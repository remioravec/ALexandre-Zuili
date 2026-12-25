import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isFullPage } from '@notionhq/client';
import { notion, relireTrackday, reservationExistante, ProprieteManquante } from '@/lib/notion';
import { PROP_RESERVATION, STATUT_RESERVATION, SYNC, propPlaces } from '@/lib/notion-map';
import { tarif, compris, NOM_VOITURE } from '@/lib/circuits';
import { creerEvenement, agendaConfigure } from '@/lib/calendar';
import { mailClient, mailInterne, type Demande } from '@/lib/mail';
import { reference } from '@/lib/reference';
import { autoriseIp, autoriseMail, prendreVerrou, libererVerrou } from '@/lib/redis';
import { env, EnvManquante, reservationFerme } from '@/lib/env';

export const dynamic = 'force-dynamic';

const Body = z.object({
  trackdayId: z.string().min(1),
  // Absente = GT3 : une page ouverte avant la mise à jour n'envoie pas ce champ.
  voiture: z.enum(['gt3', 'bmw']).default('gt3'),
  km: z.number().int().positive(),
  prenom: z.string().min(1).max(60),
  nom: z.string().min(1).max(60),
  email: z.string().email(),
  telephone: z.string().min(9).max(20),
  experience: z.enum(['Jamais roulé sur circuit', 'Quelques journées', 'Pilote régulier']),
  flexibilite: z.enum(['Cette date uniquement', 'Souple à ± 1 semaine', 'Souple à ± 1 mois']),
  accompagnants: z.enum(['Je viens seul', '1 accompagnant', '2 accompagnants', '3 et plus']),
  message: z.string().max(1000).optional(),
  hp: z.string().max(0), // honeypot : doit être vide
  // Délai minimum de 3 s entre l'ouverture du tunnel et l'envoi (§9).
  ouvertureMs: z.number().int().positive().optional(),
});

type Reponse = {
  reference: string;
  date: string;
  circuit: string;
  voiture: string;
  formule: string;
  tarif: number;
  /**
   * État des notifications. Les journaux d'exécution Vercel ne sont pas
   * toujours accessibles ; sans ce champ, un échec d'e-mail est invisible
   * depuis l'extérieur puisque la compensation renvoie quand même 201.
   * Le front l'ignore, il sert au diagnostic.
   */
  notifications: { mail: 'ok' | 'echec'; agenda: 'ok' | 'absent' | 'echec' };
};

/**
 * ALLOWED_ORIGIN accepte PLUSIEURS origines séparées par des virgules.
 *
 * Pendant une bascule de domaine, le site répond sur l'ancienne URL et sur la
 * nouvelle en même temps : n'en autoriser qu'une ferait répondre 403 au
 * formulaire depuis l'autre, sans message utile pour le visiteur.
 */
function origineAutorisee(req: NextRequest): boolean {
  const origine = req.headers.get('origin');
  // Requête same-origin : pas d'en-tête Origin, rien à refuser.
  if (origine === null) return true;
  const autorisees = env('ALLOWED_ORIGIN')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);
  return autorisees.includes(origine.replace(/\/$/, ''));
}

export async function POST(req: NextRequest) {
  let verrou: string | null = null;

  try {
    if (!origineAutorisee(req)) {
      return NextResponse.json({ erreur: 'origine' }, { status: 403 });
    }

    const cle = req.headers.get('idempotency-key');
    if (!cle) {
      return NextResponse.json(
        { erreur: 'idempotency', message: 'En-tête Idempotency-Key obligatoire.' },
        { status: 400 },
      );
    }

    // ── 1. Rate limit + honeypot + validation ──
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'inconnue';
    if (!(await autoriseIp(ip))) {
      return NextResponse.json({ erreur: 'trop_de_requetes' }, { status: 429 });
    }

    const parse = Body.safeParse(await req.json());
    if (!parse.success) {
      // Le honeypot rempli est un robot : réponse volontairement muette.
      return NextResponse.json(
        { erreur: 'validation', details: parse.error.flatten().fieldErrors },
        { status: 422 },
      );
    }
    const b = parse.data;

    if (b.ouvertureMs !== undefined && Date.now() - b.ouvertureMs < 3000) {
      return NextResponse.json({ erreur: 'trop_rapide' }, { status: 429 });
    }

    if (!(await autoriseMail(b.email.toLowerCase()))) {
      return NextResponse.json({ erreur: 'trop_de_requetes' }, { status: 429 });
    }

    // Même clé rejouée : une seule page Notion (test d'acceptation n° 4).
    // Placé APRÈS la validation : un robot qui remplit le honeypot ne doit pas
    // déclencher une requête Notion. La vérification porte sur la base, pas
    // sur un cache, donc elle tient sans Redis et après un démarrage à froid.
    const deja = await reservationExistante(cle);
    if (deja) {
      console.log(`[reservation] clé ${cle} déjà traitée -> ${deja.id}`);
      return NextResponse.json({ reference: reference(deja.id), rejouee: true }, { status: 201 });
    }

    // ── 2. Verrou anti-doublon ──
    if (!(await prendreVerrou(b.trackdayId))) {
      return NextResponse.json({ erreur: 'creneau_pris' }, { status: 409 });
    }
    verrou = b.trackdayId;

    // ── 3. Relecture Notion, jamais le cache ──
    const t = await relireTrackday(b.trackdayId);
    if (!t) return NextResponse.json({ erreur: 'creneau_ferme' }, { status: 409 });
    if (t.places <= 0) return NextResponse.json({ erreur: 'creneau_pris' }, { status: 409 });
    if (t.date < new Date().toISOString().slice(0, 10)) {
      return NextResponse.json({ erreur: 'date_passee' }, { status: 422 });
    }

    // ── 4. Tarif recalculé côté serveur. Toute valeur envoyée est ignorée. ──
    const offre = tarif(t.circuit.palier, b.km, b.voiture);
    if (!offre) {
      return NextResponse.json(
        { erreur: 'km_incompatible', message: `${b.km} km n'est pas proposé en ${NOM_VOITURE[b.voiture]} à ${t.circuit.nom}.` },
        { status: 422 },
      );
    }

    // ── 5. Création de la page Réservations ──
    // La base n'a pas de colonne « Voiture » : la voiture est écrite dans le
    // titre, et dans la formule pour la M3 (Notion crée l'option au besoin).
    const voiture = NOM_VOITURE[b.voiture];
    const formule = b.voiture === 'bmw' ? `BMW M3 ${offre.km} km` : offre.nom;
    const titre = `${b.prenom} ${b.nom} — ${b.voiture === 'bmw' ? 'BMW M3' : 'GT3'} — ${t.circuit.nom} — ${t.date.split('-').reverse().join('/')}`;
    const page = await notion().pages.create({
      parent: { database_id: env('NOTION_DB_RESERVATIONS') },
      properties: {
        [PROP_RESERVATION.nom]: { title: [{ text: { content: titre } }] },
        [PROP_RESERVATION.trackday]: { relation: [{ id: t.id }] },
        [PROP_RESERVATION.date]: { date: { start: t.date } },
        [PROP_RESERVATION.circuit]: { select: { name: t.circuit.nom } },
        [PROP_RESERVATION.formule]: { select: { name: formule } },
        [PROP_RESERVATION.distance]: { number: offre.km },
        [PROP_RESERVATION.tarif]: { number: offre.prix },
        [PROP_RESERVATION.prenom]: { rich_text: [{ text: { content: b.prenom } }] },
        [PROP_RESERVATION.nomClient]: { rich_text: [{ text: { content: b.nom } }] },
        // Types réels de la base créée le 18/09/2026 : email et phone_number,
        // pas du texte — Notion rend ainsi le contact cliquable.
        [PROP_RESERVATION.email]: { email: b.email },
        [PROP_RESERVATION.telephone]: { phone_number: b.telephone },
        [PROP_RESERVATION.experience]: { select: { name: b.experience } },
        [PROP_RESERVATION.flexibilite]: { select: { name: b.flexibilite } },
        [PROP_RESERVATION.accompagnants]: { select: { name: b.accompagnants } },
        [PROP_RESERVATION.message]: { rich_text: [{ text: { content: b.message ?? '' } }] },
        [PROP_RESERVATION.statut]: { select: { name: STATUT_RESERVATION.demande } },
        [PROP_RESERVATION.source]: { select: { name: 'Site' } },
        [PROP_RESERVATION.idempotency]: { rich_text: [{ text: { content: cle } }] },
      },
    });

    const lienNotion = isFullPage(page) ? page.url : `https://notion.so/${page.id.replace(/-/g, '')}`;
    const ref = reference(page.id);

    // ── 6. Décrémenter la capacité si la réservation est ferme (option B) ──
    if (reservationFerme()) {
      const prop = propPlaces();
      if (!prop) {
        // La base n'a aucune propriété de capacité : l'option B ne peut pas
        // tenir sa promesse. On le dit au lieu de laisser croire au blocage.
        console.error(
          `[reservation] ${ref} RESERVATION_FERME=true mais aucune propriété de ` +
            `capacité n'existe dans la base : le créneau n'est PAS bloqué. ` +
            `Créer la propriété puis définir PROP_PLACES.`,
        );
      } else {
        try {
          await notion().pages.update({
            page_id: t.id,
            properties: { [prop]: { number: Math.max(0, t.places - 1) } },
          });
        } catch (e) {
          console.error(`[reservation] ${ref} décrément de « ${prop} » impossible`, e);
        }
      }
    }

    const demande: Demande = {
      reference: ref,
      date: t.date,
      voiture,
      circuit: t.circuit.nom,
      formule,
      km: offre.km,
      tarif: offre.prix,
      compris: compris(t.circuit.palier),
      prenom: b.prenom,
      nom: b.nom,
      email: b.email,
      telephone: b.telephone,
      experience: b.experience,
      flexibilite: b.flexibilite,
      accompagnants: b.accompagnants,
      ...(b.message ? { message: b.message } : {}),
      lienNotion,
    };

    // ── 7 et 8. Agenda puis e-mails. COMPENSATION : la réservation existe
    // déjà, on ne renvoie jamais d'erreur au client pour ces étapes. ──
    let lienAgenda: string | null = null;
    const echecs: string[] = [];

    if (!agendaConfigure()) {
      console.warn(
        `[reservation] ${ref} agenda non configuré : aucun événement créé. ` +
          `Renseigner GOOGLE_SA_EMAIL, GOOGLE_SA_PRIVATE_KEY et GOOGLE_CALENDAR_ID.`,
      );
    } else {
      try {
        lienAgenda = await creerEvenement({
          date: t.date,
          voiture,
          circuit: t.circuit.nom,
          palier: t.circuit.palier,
          prenom: b.prenom,
          nom: b.nom,
          km: offre.km,
          formule,
          tarif: offre.prix,
          compris: compris(t.circuit.palier),
          email: b.email,
          telephone: b.telephone,
          experience: b.experience,
          flexibilite: b.flexibilite,
          accompagnants: b.accompagnants,
          ...(b.message ? { message: b.message } : {}),
          lienNotion,
        });
      } catch (e) {
        echecs.push(SYNC.echecAgenda);
        console.error(`[reservation] ${ref} échec agenda`, e);
      }
    }

    let detailMail: string | null = null;
    try {
      await Promise.all([mailClient(demande), mailInterne({ ...demande, lienAgenda })]);
    } catch (e) {
      echecs.push(SYNC.echecMail);
      detailMail = e instanceof Error ? e.message.split('\n')[0]!.slice(0, 200) : String(e);
      console.error(`[reservation] ${ref} échec mail`, e);
    }

    if (echecs.length > 0) {
      try {
        await notion().pages.update({
          page_id: page.id,
          properties: { [PROP_RESERVATION.sync]: { select: { name: echecs.join(' + ') } } },
        });
      } catch (e) {
        // La propriété Sync n'existe peut-être pas encore dans la base.
        console.error(`[reservation] ${ref} marquage Sync impossible`, e);
      }
    }

    const reponse: Reponse = {
      reference: ref,
      date: t.date,
      voiture,
      circuit: t.circuit.nom,
      formule,
      tarif: offre.prix,
      notifications: {
        mail: echecs.includes(SYNC.echecMail) ? 'echec' : 'ok',
        agenda: !agendaConfigure() ? 'absent' : echecs.includes(SYNC.echecAgenda) ? 'echec' : 'ok',
      },
    };

    // Journal sans données personnelles (§9).
    console.log(
      `[reservation] ${ref} voiture=${b.voiture} circuit=${t.circuit.slug} date=${t.date} km=${offre.km} statut=${
        echecs.length ? echecs.join('+') : 'ok'
      }`,
    );

    // Le détail de l'erreur n'est rendu qu'à un appelant qui présente le
    // jeton de diagnostic : il peut nommer un hôte SMTP ou une adresse.
    const diag =
      detailMail !== null &&
      process.env.DIAG_TOKEN &&
      req.headers.get('x-diag') === process.env.DIAG_TOKEN;

    return NextResponse.json(diag ? { ...reponse, mailErreur: detailMail } : reponse, {
      status: 201,
    });
  } catch (e) {
    if (e instanceof EnvManquante || e instanceof ProprieteManquante) {
      console.error('[reservation] configuration incomplète :', e.message);
      return NextResponse.json({ erreur: 'configuration', message: e.message }, { status: 503 });
    }
    console.error('[reservation] échec', e);
    return NextResponse.json({ erreur: 'serveur' }, { status: 500 });
  } finally {
    // ── 9. Libérer le verrou ──
    if (verrou) await libererVerrou(verrou);
  }
}
