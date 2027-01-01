import { existsSync, readFileSync } from 'node:fs';
import { catalogue, tableau, listeCompris, cartesCircuits, longueur, eur, des, urlCircuit } from './blocs.mjs';
import { editeur, editeurComplet, sirenLisible, champ } from './editeur.mjs';

const lire = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const { circuits, voitures } = catalogue;
const M3A = eur(des('bmw', 'A'));
const M3B = eur(des('bmw', 'B'));
const GTA = eur(des('gt3', 'A'));
const GTB = eur(des('gt3', 'B'));
const GTC = eur(des('gt3', 'C'));
const prixDe = (v, p, km) => eur(voitures[v].paliers[p].find((o) => o.km === km).prix);

/**
 * Contenu des pages réelles. Un objet = une URL de la feuille ROADMAP CONTENU.
 *
 * Règle de fond : aucun chiffre inventé. Tous les prix et toutes les distances
 * viennent de content/catalogue.json, jamais recopiés ici. Ce qui n'est pas
 * vérifié n'est pas écrit.
 *
 * LE MANS : consigne de Guillaume Léger du 08/12/2026, le circuit Bugatti
 * interdit de faire la publicité de STAGES. Le Mans n'apparaît donc qu'en
 * location (cartes, tarifs, réservation), jamais sur une page « stage ».
 */

const CTA3 = `<div class="cta3">
  <a class="btn btn-1" href="#reserver">Réserver une date</a>
  <a class="btn btn-2" href="tel:+33638685961">06 38 68 59 61</a>
  <span class="q">Une question avant de réserver&nbsp;? <a href="#faq-page">Voir les questions fréquentes</a></span>
</div>`;

const CTA = (t = 'Voir les dates disponibles', voiture, circuit) =>
  `<p class="pcta"><a class="btn btn-1" href="#reserver"${voiture ? ` data-voiture="${voiture}"` : ''}${circuit ? ` data-circuit="${circuit}"` : ''}>${t}</a> <a class="btn btn-2" href="tel:+33638685961">06 38 68 59 61</a></p>`;

const COMPRIS = listeCompris('A');

/**
 * ═══ Photos de la M3 — Spyk Photo ═══
 *
 * Roulage du 5 décembre 2026 à Clastres (journée JourneeCircuit.fr).
 * L'archive livrée par le photographe contient TROIS photos de la voiture :
 * les deux autres fichiers (IMG_0000, img_00000) sont les encarts publicitaires
 * du photographe, écartés.
 *
 * DROITS : le site de Spyk Photo réserve l'illustration d'un site
 * professionnel aux détenteurs d'un certificat de cession. Rémi a confirmé
 * le 19/12/2026 que l'accord est détenu. Le filigrane « SPYK PHOTO » est
 * CONSERVÉ volontairement — l'enlever serait une dénaturation — et le crédit
 * est porté sous la galerie.
 *
 * Le bloc ne s'écrit que si les fichiers sont là : à défaut, la page sort
 * sans galerie plutôt qu'avec des images cassées.
 */
const PHOTOS_BMW = [
  ['bmw-clastres-1.webp', "La BMW M3 de DRS Expérience, noire à bandes bleues, de trois quarts avant sur le circuit de Clastres"],
  ['bmw-clastres-2.webp', "La BMW M3 de DRS Expérience lancée en ligne droite sur le circuit de Clastres"],
  ['bmw-clastres-3.webp', "L'arrière de la BMW M3 en appui dans un virage de Clastres, badge M3 et quatre sorties d'échappement"],
];

/** Présentes seulement : rien n'est écrit pour un fichier absent. */
function photosBmw() {
  return PHOTOS_BMW.filter(([f]) => existsSync(new URL('../public/assets/' + f, import.meta.url)));
}

/**
 * Image d'en-tête, au gabarit des autres pages réelles (`.duo flat rise`).
 * La première photo Spyk en tient lieu. Tant qu'elle manque, la page sort
 * SANS image : aucune autre photo du site ne montre la M3 — toutes montrent
 * la 911 — et en mettre une ici tromperait.
 * 16/9 : c'est le format natif des fichiers (5184 × 2916), donc aucun recadrage.
 */
function heroBmw() {
  const [premiere] = photosBmw();
  if (!premiere) return '';
  const [f, alt] = premiere;
  return `
    <div class="duo flat rise" style="aspect-ratio:16/9">
      <img src="/assets/${f}" alt="${alt}" width="1600" height="900" fetchpriority="high">
    </div>`;
}

function galerieBmw() {
  const presentes = photosBmw().slice(1);
  if (presentes.length === 0) return '';
  const cartes = presentes
    .map(
      ([f, alt]) => `      <figure class="gal-ph"><img src="/assets/${f}" alt="${alt}" loading="lazy" width="1200" height="675"></figure>`,
    )
    .join('\n');
  /* `gal-${n}` : à deux photos, la grille passe en deux colonnes égales —
     sans quoi la première occuperait deux colonnes sur trois et laisserait
     un trou. */
  return `
<section class="band" style="background:var(--oak-deep);border-block:1px solid var(--line)">
  <div class="shell">
    <div class="hd rise"><h2>La voiture, à Clastres</h2>
      <p>Photographies prises le 5&nbsp;décembre 2026, lors d'un roulage sur le circuit.</p></div>
    <div class="gal gal-${presentes.length} rise">
${cartes}
    </div>
    <p class="gal-cr">Photographies&nbsp;: <b>Spyk Photo</b>.</p>
  </div>
</section>`;
}

/** Un paragraphe par circuit : situation et caractère, rien d'invérifiable. */
const TEXTE_CIRCUIT = {
  clastres: "Clastres est tracé sur une ancienne base aérienne, près de Saint-Quentin. C'est notre circuit le plus court : on repasse souvent au même endroit, ce qui aide à corriger un freinage d'un tour à l'autre. La GT3 et la M3 y ont toutes les deux roulé en 2026.",
  'les-ecuyers': "Le circuit des Écuyers se trouve à Beuvardes, dans le sud de l'Aisne. Son tracé est vallonné et enchaîne dix-huit virages. Il reste au tarif des petits circuits, ce qui en fait une bonne option depuis Paris ou Reims.",
  'la-ferte-gaucher': "La Ferté-Gaucher est en Seine-et-Marne, à environ une heure de l'est parisien. C'est le circuit le plus proche de Paris parmi nos huit, au tarif des petits circuits.",
  'dijon-prenois': "Dijon-Prenois a reçu le Grand Prix de France de Formule 1 dans les années 1970 et 1980. Le tracé est rapide, vallonné, et ne compte que dix virages : la vitesse de passage y compte plus que le freinage.",
  'magny-cours': "Magny-Cours, au sud de Nevers, a reçu le Grand Prix de France de Formule 1 jusqu'en 2008. Les appuis s'enchaînent : une erreur de placement se paie deux virages plus loin.",
  'le-castellet': "Le circuit Paul Ricard est au Castellet, dans le Var. Il est connu pour sa ligne droite du Mistral et ses larges dégagements bleus et rouges. Il se réserve en Porsche GT3.",
  'spa-francorchamps': "Spa-Francorchamps, dans les Ardennes belges, est le plus long de nos circuits : sept kilomètres, avec l'enchaînement de l'Eau Rouge et du Raidillon. Il se réserve en Porsche GT3.",
};

function pagesCircuit() {
  return Object.entries(circuits)
    .filter(([, c]) => !c.sansPage)
    .map(([slug, c]) => {
      const m3 = des('bmw', c.palier);
      const gt3 = des('gt3', c.palier);
      const quoi = m3 ? 'en Porsche 911 GT3 ou en BMW M3' : 'en Porsche 911 GT3';
      const autres = Object.keys(circuits).filter((k) => k !== slug && circuits[k].palier === c.palier);
      // Quatre cartes : le même palier d'abord, puis les autres circuits.
      const suite = [...autres, ...Object.keys(circuits).filter((k) => k !== slug && !autres.includes(k))].slice(0, 4);
      return {
        url: `/circuits/${slug}/`,
        title: `${c.court} : rouler ${m3 ? 'en GT3 ou en M3' : 'en Porsche GT3'} | DRS Experience`,
        description: `Louez une voiture sur le circuit ${c.court} ${quoi}, coach à bord. Dès ${eur(m3 ?? gt3)} TTC, dates ouvertes et réservation en ligne.`,
        fil: [{ nom: 'Circuits', url: '/circuits/' }, { nom: c.court }],
        service: true,
        corps: `
<section class="band">
  <div class="shell">
    <div class="circ-tete">
      <div>
        <p class="label rise">${c.lieu}</p>
        <h1 class="rise">${c.court}</h1>
        <div class="brief rise">
          <p>${TEXTE_CIRCUIT[slug]}</p>
          <div class="keys">
            <span class="key"><b>${longueur(c)}</b></span>
            <span class="key"><b>${c.virages}</b> virages</span>
            ${m3 ? `<span class="key">M3 dès <b>${eur(m3)}</b></span>` : ''}
            <span class="key">GT3 dès <b>${eur(gt3)}</b></span>
          </div>
          <p class="pcta">${m3 ? `<a class="btn btn-1" href="#reserver" data-voiture="gt3" data-circuit="${slug}">Réserver la GT3</a> <a class="btn btn-1" href="#reserver" data-voiture="bmw" data-circuit="${slug}">Réserver la M3</a>` : `<a class="btn btn-1" href="#reserver" data-voiture="gt3" data-circuit="${slug}">Réserver la GT3</a> <a class="btn btn-2" href="tel:+33638685961">06 38 68 59 61</a>`}</p>
        </div>
      </div>
      <figure class="rise"><img src="/assets/${c.photo}" alt="${c.alt}" width="760" height="506" fetchpriority="high">${c.reelle ? '' : "<figcaption>Photo d'illustration</figcaption>"}</figure>
    </div>
  </div>
</section>

<section class="band" id="dates" style="background:var(--oak-deep);border-block:1px solid var(--line)">
  <div class="shell">
    <div class="hd rise"><h2>Les dates ouvertes</h2><p>${m3 ? 'Choisissez une date, puis votre voiture. ' : ''}Nous confirmons sous 24 heures.</p></div>
    <div class="jours" data-dates="${slug}"><p class="sans-date">Chargement du calendrier…</p></div>
  </div>
</section>

<section class="band" id="tarifs">
  <div class="shell">
    <div class="hd rise"><h2>Les tarifs à ${c.court}</h2></div>
    <div class="rise">${tableau(c.palier, { slug })}</div>
    <p class="tarif-note rise">La caution et les conditions vous sont données avant de confirmer.${slug === 'magny-cours' ? ' Pour la pédagogie, voyez le <a href="/stage-de-pilotage/magny-cours/">stage de pilotage à Magny-Cours</a>.' : slug === 'la-ferte-gaucher' ? ' Pour la pédagogie, voyez le <a href="/stage-de-pilotage/ile-de-france/">stage de pilotage en Île-de-France</a>.' : ''}</p>
  </div>
</section>

<section class="band" style="background:var(--oak-deep);border-block:1px solid var(--line)">
  <div class="shell">
    <div class="hd rise"><h2>Autres circuits</h2><p><a href="/circuits/">Voir les huit circuits</a></p></div>
    <div class="rise">${cartesCircuits(suite)}</div>
  </div>
</section>`,
      };
    });
}

export const pages = [
  /* ───────────────────────── les deux voitures : la M3 ─────────────────── */
  {
    url: '/experience-bmw/',
    title: `BMW M3 F80 sur circuit, dès ${M3A} | DRS Experience`,
    description: `Louez une BMW M3 F80 sur circuit, coach à bord : de 30 à 300 km au volant, dès ${M3A} sur petit circuit et ${M3B} sur grand circuit, tout compris.`,
    fil: [{ nom: 'BMW M3 F80' }],
    service: true,
    corps: `
<section class="band">
  <div class="shell">
    <p class="label rise">BMW M3 F80</p>
    <h1 class="rise">Rouler sur circuit en BMW M3</h1>
    <div class="brief rise">
      <p>La M3 de DRS Experience se réserve de <b>30 à 300 km</b> au volant, sur six circuits. Un coach est à bord, et l'inscription, l'assurance, le transport, le carburant et les consommables sont compris.</p>
      <div class="keys">
        <span class="key">Dès <b>${M3A}</b> sur petit circuit</span>
        <span class="key">Dès <b>${M3B}</b> sur grand circuit</span>
        <span class="key">Permis B, <b>sans expérience</b></span>
      </div>
      ${CTA('Réserver la M3', 'bmw')}
    </div>${heroBmw()}
  </div>
</section>

<section class="band" id="tarifs">
  <div class="shell">
    <div class="hd rise"><h2>Les tarifs de la M3</h2>
      <p>Prix TTC. Vous choisissez une distance, le reste est compris.</p></div>
    <div class="deux-tab rise">
      <div><h3>Petits circuits</h3>${tableau('A', { voiture: 'bmw' })}</div>
      <div><h3>Grands circuits</h3>${tableau('B', { voiture: 'bmw' })}</div>
    </div>
    <p class="tarif-note rise">Dates programmées selon disponibilités. Les conditions et la caution sont précisées à la réservation. Pour comparer avec la Porsche, voyez <a href="/tarifs/">tous les tarifs</a>.</p>
  </div>
</section>
${galerieBmw()}
<section class="band" id="circuits-m3">
  <div class="shell">
    <div class="hd rise"><h2>Où rouler en M3</h2><p>Paul Ricard et Spa-Francorchamps se réservent en <a href="/location-porsche-gt3/">Porsche GT3</a>.</p></div>
    <div class="rise">${cartesCircuits(Object.keys(circuits).filter((c) => circuits[c].palier !== 'C')).replaceAll('data-circuit=', 'data-voiture="bmw" data-circuit=')}</div>
  </div>
</section>`,
    faq: [
      ["Combien coûte un roulage en BMW M3 ?", `De ${M3A} les 30 km à ${prixDe('bmw', 'A', 200)} les 200 km sur petit circuit, et de ${M3B} les 90 km à ${prixDe('bmw', 'B', 300)} les 300 km sur grand circuit. Tout est compris.`],
      ['Sur quels circuits la M3 roule-t-elle ?', "Clastres, Les Écuyers, La Ferté-Gaucher, Dijon-Prenois, Le Mans Bugatti et Magny-Cours Grand Prix."],
      ["Quel écart de prix avec la Porsche GT3 ?", `Pour 50 km sur petit circuit, comptez ${prixDe('bmw', 'A', 50)} en M3 et ${prixDe('gt3', 'A', 50)} en GT3. Pour 90 km sur grand circuit, ${M3B} en M3 et ${GTB} en GT3.`],
      ["Faut-il de l'expérience ?", "Non. Un permis B en cours de validité suffit, et le coach reste à bord."],
    ],
  },

  /* ───────────────────────── tarifs ─────────────────────────────────────── */
  {
    url: '/tarifs/',
    title: 'Tarifs location de voiture sur circuit : GT3 et M3 | DRS Experience',
    description: `Tous les prix TTC pour rouler sur circuit en BMW M3 (dès ${M3A}) ou en Porsche 911 GT3 (dès ${GTA}), par circuit et par distance.`,
    fil: [{ nom: 'Tarifs' }],
    service: true,
    corps: `
<section class="band">
  <div class="shell">
    <h1 class="rise">Tarifs</h1>
    <div class="brief rise">
      <p>Le prix dépend de trois choix : la <b>voiture</b>, le <b>circuit</b> et la <b>distance</b> au volant. Il est TTC et ne bouge plus ensuite.</p>
      ${CTA('Réserver une date')}
    </div>
    <div class="deux-tab rise" style="margin-top:clamp(34px,4vw,56px)">
      <div><h2 class="h3">Petits circuits</h2>${tableau('A')}</div>
      <div><h2 class="h3">Grands circuits</h2>${tableau('B')}</div>
      <div><h2 class="h3">Paul Ricard et Spa</h2>${tableau('C')}</div>
      <div class="texte"><h2 class="h3">Bon à savoir</h2>
        <ul class="liste">
          <li>Les formules GT3 peuvent se <b>partager à plusieurs</b>.</li>
          <li>Les 200 et 300 km en GT3 sur grand circuit se font <b>en duo</b>.</li>
          <li>La <b>caution</b> et les conditions vous sont données avant de confirmer.</li>
          <li><b>Aucun paiement en ligne</b> : vous envoyez une demande, nous confirmons sous 24 heures.</li>
        </ul></div>
    </div>
  </div>
</section>`,
  },

  /* ───────────────────────── circuits : liste ──────────────────────────── */
  {
    url: '/circuits/',
    title: 'Circuits et dates pour rouler en GT3 ou en M3 | DRS Experience',
    description: 'Huit circuits en France et en Belgique pour louer une Porsche 911 GT3 ou une BMW M3 : tarifs, longueur et prochaines dates ouvertes.',
    fil: [{ nom: 'Circuits' }],
    service: true,
    corps: `
<section class="band">
  <div class="shell">
    <h1 class="rise">Circuits et dates</h1>
    <div class="brief rise">
      <p>Huit circuits, deux voitures. Chaque carte affiche les prochaines dates de notre calendrier et ouvre la réservation.</p>
    </div>
    <div class="rise" style="margin-top:clamp(26px,3vw,42px)">${cartesCircuits()}</div>
    <p class="tarif-note rise">Les cartes marquées « photo réelle » montrent notre voiture sur place, les autres portent une photo d'illustration.</p>
  </div>
</section>`,
  },
  ...pagesCircuit(),

  /* ───────────────────────── le moniteur ────────────────────────────────── */
  {
    url: '/le-moniteur/',
    title: 'Guillaume Léger, moniteur de pilotage sur circuit | DRS Experience',
    description: "Guillaume Léger, moniteur diplômé et fondateur de GL Coaching Racing, est à bord de la Porsche 911 GT3 et de la BMW M3 à chaque roulage.",
    fil: [{ nom: 'Le moniteur' }],
    graphe: [{
      '@type': 'Person', '@id': 'https://drs-experience.com/le-moniteur/#guillaume', name: 'Guillaume Léger',
      jobTitle: 'Moniteur diplômé de pilotage', url: 'https://drs-experience.com/le-moniteur/',
      worksFor: { '@type': 'Organization', name: 'GL Coaching Racing' },
      knowsAbout: ['Pilotage sur circuit', 'Coaching automobile', 'Trajectoires', 'Freinage'],
      telephone: '+33638685961',
    }],
    corps: lire('./moniteur.html').replace(
      '{{CIRCUITS}}',
      Object.entries(circuits).filter(([, c]) => !c.sansPage).map(([k, c]) => `<a href="${urlCircuit(k)}">${c.court}</a>`).join(''),
    ),
  },

  /* ───────────────────────── silo : stage de pilotage ───────────────────── */
  {
    url: '/stage-de-pilotage/',
    title: 'Stage de pilotage sur circuit en GT3 ou en M3 | DRS Experience',
    description:
      `Stage de pilotage sur circuit en BMW M3 ou en Porsche 911 GT3, moniteur à bord : de 30 à 300 km au volant, tout compris, dès ${M3A}.`,
    fil: [{ nom: 'Stage de pilotage sur circuit' }],
    service: true,
    corps: `
<section class="band">
  <div class="shell">
    <p class="label rise">Location de voiture sur circuit</p>
    <h1 class="rise">Stage de pilotage sur circuit</h1>
    <div class="brief rise">
      <p>La plupart des <b>stages de pilotage</b> se vendent au tour : trois à six boucles dans une voiture partagée avec dix autres personnes, casque prêté, moniteur au premier relais puis au revoir. C'est une belle entrée en matière, et ce n'est pas ce que nous faisons.</p>
      <p>Chez DRS Experience, vous choisissez une voiture, la <a href="/experience-bmw/">BMW M3</a> ou la <a href="/location-porsche-gt3/">Porsche 911 GT3</a>. Elle ne roule qu'avec vous, le moniteur est à bord du premier au dernier tour, et vous achetez des kilomètres : de 30 à 300.</p>
      <div class="keys">
        <span class="key">M3 dès <b>${M3A}</b></span>
        <span class="key">GT3 dès <b>${GTA}</b></span>
        <span class="key">Moniteur <b>sur tous les tours</b></span>
        <span class="key">Permis B, <b>sans expérience</b></span>
      </div>
      ${CTA('Demander une date')}
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Tours comptés ou kilomètres : ce que vous achetez vraiment</h2></div>
    <div class="rise texte">
      <p>Le marché du stage de pilotage affiche aujourd'hui des offres à partir de 107 à 250 € selon les circuits et les organisateurs. Ce prix achète, presque partout, le même produit : <b>quelques tours</b> dans une voiture d'école partagée, sur un tracé souvent raccourci, avec un briefing collectif.</p>
      <p>Un roulage DRS n'a pas le même objet. Vous ne venez pas goûter, vous venez <b>progresser</b> : il faut des kilomètres, la même voiture d'un relais à l'autre, et quelqu'un à droite qui voit ce que vous faites et vous le dit entre chaque session. La différence de prix n'est pas une marge, c'est une différence de nature.</p>
      <p>Si vous cherchez un simple baptême, un stage classique vous servira mieux, et nous vous le dirons. Si vous voulez comprendre ce que vous faites et le refaire mieux, c'est ici.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Deux voitures pour apprendre</h2></div>
    <div class="deux-ph rise">
      <figure><img src="/assets/bmw-clastres-1.webp" alt="${voitures.bmw.alt}" width="1600" height="900" loading="lazy"><figcaption>BMW M3 F80, photo Spyk Photo</figcaption></figure>
      <figure><img src="/assets/hero-fond.webp" alt="${voitures.gt3.alt}" width="1500" height="843" loading="lazy"><figcaption>Porsche 911 GT3 992.2 Touring</figcaption></figure>
    </div>
    <div class="rise texte">
      <p>La <b>BMW M3 F80</b> est le format le plus accessible : on commence à 30 km, pour ${M3A}. Elle convient à une première fois comme à un pilote qui veut revenir souvent.</p>
      <p>La <b>Porsche 911 GT3 992.2 Touring</b> développe 510 chevaux atmosphériques pour 2,8 kg par cheval. Ses roues arrière directrices aident à la placer dans les épingles.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Le moniteur fait partie de la prestation</h2></div>
    <div class="rise texte">
      <p><a href="/le-moniteur/">Guillaume Léger</a>, moniteur de pilotage et fondateur de GL Coaching Racing, accompagne chaque roulage. Il est à bord sur tous les tours : trajectoires, points de freinage, placement du regard, et un débrief entre chaque session plutôt qu'un bilan expédié à la fin.</p>
      <p>Son tarif n'est pas une option ajoutée au devis : il est déjà compris dans les prix ci-dessous.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Les tarifs des stages</h2><p>Prix TTC sur petit circuit. Les autres sont sur la page <a href="/tarifs/">tarifs</a>.</p></div>
    <div class="rise">${tableau('A')}</div>
    ${CTA()}
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Où faire votre stage</h2></div>
    <div class="rise">${cartesCircuits(Object.keys(circuits).filter((c) => !circuits[c].sansPage))}</div>
    <div class="rise texte">
      <p>Deux pages détaillent un lieu : <a href="/stage-de-pilotage/magny-cours/">Magny-Cours</a> et, au départ de Paris, <a href="/stage-de-pilotage/ile-de-france/">l'Île-de-France</a>. Un tracé court travaille le placement, un grand tracé travaille le rythme. Si vous hésitez, appelez-nous.</p>
    </div>
  </div>
</section>`,
    faq: [
      ['Faut-il avoir déjà roulé sur circuit&nbsp;?',
       "Non. Le rythme est calé sur le vôtre. Un permis B en cours de validité suffit."],
      ['Le moniteur est-il obligatoire&nbsp;?',
       "Il est systématique, et compris dans le prix affiché. C'est ce qui distingue un roulage DRS d'une location sèche."],
      ['Que se passe-t-il si la météo est mauvaise&nbsp;?',
       "Le roulage se fait sous la pluie comme au sec, c'est même le meilleur moment pour travailler la douceur. Les reports éventuels sont décidés avec le circuit et discutés avec vous."],
      ['Peut-on offrir un stage&nbsp;?',
       "Oui, sous forme de bon valable un an. Le bénéficiaire choisit ensuite sa voiture, son circuit et sa date."],
    ],
  },

  /* ───────────────────────── fille : Magny-Cours ───────────────────────── */
  {
    url: '/stage-de-pilotage/magny-cours/',
    title: 'Stage de pilotage à Magny-Cours en GT3 ou en M3 | DRS Experience',
    description:
      `Stage de pilotage à Magny-Cours en BMW M3 (dès ${M3B}) ou en Porsche 911 GT3 (dès ${GTB}), moniteur à bord, de 90 à 300 km, tout compris.`,
    fil: [{ nom: 'Stage de pilotage sur circuit', url: '/stage-de-pilotage/' }, { nom: 'Magny-Cours' }],
    service: true,
    corps: `
<section class="band">
  <div class="shell">
    <p class="label rise">Nièvre · circuit de Nevers Magny-Cours</p>
    <h1 class="rise">Stage de pilotage à Magny-Cours</h1>
    <div class="brief rise">
      <p>Magny-Cours a reçu le <b>Grand Prix de France de Formule 1</b> jusqu'en 2008. Son tracé Grand Prix reste l'un des mieux entretenus du pays, et le tracé Club, plus court (environ 2,5 km), sert aux formats d'initiation. Nous y emmenons la <a href="/experience-bmw/">BMW M3</a> et la <a href="/location-porsche-gt3/">Porsche 911 GT3</a>.</p>
      <div class="keys">
        <span class="key">Ancien tracé <b>F1</b></span>
        <span class="key">De <b>90 à 300 km</b> au volant</span>
        <span class="key">Moniteur <b>sur tous les tours</b></span>
      </div>
      ${CTA('Réserver à Magny-Cours', null, 'magny-cours')}
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Un tracé qui apprend le rythme</h2></div>
    <div class="duo flat rise" style="aspect-ratio:3/2;max-width:760px">
      <img src="/assets/circuit-magny-cours.webp" alt="Voiture de course sur circuit, photo d'illustration" width="760" height="506" loading="lazy">
    </div>
    <div class="rise texte">
      <p>Magny-Cours demande de la <b>continuité</b> : les appuis s'enchaînent, et une erreur de placement se paie deux virages plus loin. C'est le tracé sur lequel on progresse le plus vite en lecture de trajectoire, parce que la faute y est immédiatement lisible au chrono.</p>
      <p>La journée suit le même découpage qu'ailleurs : reconnaissance, puis des relais de vingt minutes consacrés chacun à un objectif, avec débrief entre chaque. Le moniteur est à bord du premier au dernier tour.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Tarifs à Magny-Cours</h2></div>
    ${tableau('B', { slug: 'magny-cours' })}
    <div class="rise texte">
      <p>Les dates ouvertes sont sur la page du <a href="/circuits/magny-cours/">circuit de Magny-Cours</a>.</p>
      ${CTA('Voir les dates à Magny-Cours', null, 'magny-cours')}
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Avant de réserver</h2></div>
    <div class="rise texte">
      <p>Le circuit se trouve au sud de Nevers, à environ deux heures et demie de Paris et une heure et demie de Lyon. Permis B en cours de validité, vêtements couvrants, chaussures fines : le casque et le reste sont fournis.</p>
      <p>Pour comparer les formats et les distances, voyez la page <a href="/stage-de-pilotage/">stage de pilotage sur circuit</a>. Le parcours du <a href="/le-moniteur/">moniteur</a> est sur sa page.</p>
    </div>
  </div>
</section>`,
    faq: [
      ['Roule-t-on sur le tracé Grand Prix&nbsp;?',
       "C'est le tracé que nous privilégions ; l'organisation dépend du calendrier du circuit, qui alterne Grand Prix et Club selon les journées. La date proposée précise le tracé retenu."],
      ['Combien de tours pour la formule 90 km&nbsp;?',
       `Une vingtaine de tours du Grand Prix, en relais encadrés, pour ${M3B} en M3 et ${GTB} en GT3.`],
      ["Faut-il une expérience de la monoplace&nbsp;?",
       "Non, et ce n'est pas le même exercice. Nous roulons en GT, voiture fermée, avec un moniteur à bord. Aucune expérience préalable n'est demandée."],
      ['Le transport de la voiture est-il compris&nbsp;?',
       "Oui, en M3 comme en GT3. L'inscription, l'assurance, le carburant, le coaching et les consommables le sont aussi."],
    ],
  },
  /* ──────────── fille commerciale : louer la GT3 sur circuit ──────────── */
  {
    url: '/location-porsche-gt3/',
    title: 'Location Porsche GT3 sur circuit, la 992.2 Touring | DRS Experience',
    description:
      `Location d'une Porsche 911 GT3 992.2 Touring sur circuit, coach à bord : de 50 à 300 km, tout compris, dès ${GTA}. Huit circuits en France et en Belgique.`,
    fil: [{ nom: 'Location Porsche GT3 sur circuit' }],
    service: true,
    corps: `
<section class="band">
  <div class="shell">
    <p class="label rise">Porsche 911 GT3 992.2 Touring</p>
    <h1 class="rise">Louer une Porsche GT3 sur circuit</h1>
    <div class="brief rise">
      <p>Une <b>location de Porsche GT3 sur circuit</b>, ce n'est pas une location de voiture à laquelle on ajoute une piste. La 911 GT3 992.2 Touring ne roule qu'avec vous, un coach est à bord du premier au dernier tour, et vous choisissez votre distance : de 50 à 300 km.</p>
      <div class="keys">
        <span class="key"><b>510 ch</b> · 2,8 kg par cheval</span>
        <span class="key">Dès <b>${GTA}</b> sur petit circuit</span>
        <span class="key">Dès <b>${GTB}</b> sur grand circuit</span>
      </div>
      ${CTA('Réserver la GT3', 'gt3')}
    </div>
    <nav class="toc rise" aria-label="Sommaire">
      <p>Sur cette page</p>
      <ol>
        <li><a href="#route-ou-piste">Louer une Porsche pour la route ou pour la piste ?</a></li>
        <li><a href="#ce-que-vous-louez">Ce que vous louez exactement</a></li>
        <li><a href="#la-voiture">La 992.2 Touring en détail</a></li>
        <li><a href="#tours-ou-km">Tours comptés ou kilomètres : l'écart en un coup d'œil</a></li>
        <li><a href="#tarifs">Les tarifs par circuit</a></li>
        <li><a href="#choisir">Trois questions pour choisir votre distance</a></li>
      </ol>
    </nav>
  </div>
</section>

<section class="band" id="route-ou-piste">
  <div class="shell">
    <div class="hd rise"><h2>Louer une Porsche pour la route ou pour la piste ?</h2></div>
    <div class="rise texte">
      <p>Les deux existent, et ce ne sont pas les mêmes métiers. Si vous cherchez une Porsche <b>pour la route</b> — un week-end, un mariage, un déplacement — les loueurs généralistes et les plateformes entre particuliers font cela très bien, à la journée ou à la semaine.</p>
      <p>Ici, la voiture ne sort pas sur route ouverte. Elle est préparée pour la piste, chaussée pour la piste, et elle vous est confiée <b>sur un circuit fermé, avec un moniteur</b>. L'assurance et le transport de la voiture sont compris sur les petits et grands circuits.</p>
      <p>Si c'est la route que vous cherchez, nous ne sommes pas le bon interlocuteur, et autant le dire tout de suite. Si c'est la piste, la suite de cette page vous dit exactement ce que vous achetez.</p>
    </div>
  </div>
</section>

<section class="band" id="ce-que-vous-louez">
  <div class="shell">
    <div class="hd rise"><h2>Ce que vous louez exactement</h2></div>
    <div class="duo flat rise" style="aspect-ratio:16/9;max-width:900px">
      <img src="/assets/hero-fond.webp" alt="${voitures.gt3.alt}" width="1500" height="843" loading="lazy">
    </div>
    <div class="rise texte">
      <p>Une <b>911 GT3 992.2 Touring</b> : flat-six atmosphérique de 4,0 litres, 510 chevaux, boîte PDK à sept rapports, roues arrière directrices. Le rapport qui compte n'est pas la puissance mais le poids : <b>2,8 kg par cheval</b>. C'est ce qui lui permet de freiner tard, de se placer tôt et de rester rapide quand le pilote devient précis — là où une sportive plus lourde demande d'être brusquée.</p>
      <p>Il n'y a <b>qu'une GT3</b> chez nous : vous gardez la même voiture d'un relais à l'autre. Si vous préférez commencer plus doucement, la <a href="/experience-bmw/">BMW M3</a> se réserve sur les mêmes dates.</p>
      <h3>Ce qui est compris</h3>
      ${COMPRIS}
    </div>
  </div>
</section>

${lire('./gt3-details.html')}
<section class="band" id="tours-ou-km">
  <div class="shell">
    <div class="hd rise"><h2>Tours comptés ou kilomètres : l'écart en un coup d'œil</h2></div>
    <div class="rise texte">
      <p>Le marché du roulage grand public se vend au tour : quelques boucles dans une voiture partagée, à partir d'environ 100 à 250 € selon les circuits et les organisateurs. Rapporté à la distance réellement parcourue, l'écart saute aux yeux.</p>
    </div>
    <figure class="cmp rise" aria-label="Distance au volant selon le format">
      <div class="row"><span class="lab">Baptême, 3 tours</span><span class="bar"><i style="width:4%"></i><b>environ 13 km</b></span></div>
      <div class="row"><span class="lab">Stage, 10 tours</span><span class="bar"><i style="width:14%"></i><b>environ 42 km</b></span></div>
      <div class="row"><span class="lab">DRS · 90 km</span><span class="bar"><i style="width:30%"></i><b>90 km</b></span></div>
      <div class="row"><span class="lab">DRS · 140 km</span><span class="bar"><i style="width:47%"></i><b>140 km</b></span></div>
      <div class="row"><span class="lab">DRS · 200 km</span><span class="bar"><i style="width:67%"></i><b>200 km</b></span></div>
      <div class="row"><span class="lab">DRS · 300 km</span><span class="bar"><i style="width:100%"></i><b>300 km</b></span></div>
      <figcaption>Tours convertis en kilomètres sur la base d'un tracé de 4,2 km. Les formats baptême et stage sont ceux affichés par les organisateurs généralistes ; les distances DRS sont celles des formules GT3 sur grand circuit.</figcaption>
    </figure>
  </div>
</section>

<section class="band" id="tarifs">
  <div class="shell">
    <div class="hd rise"><h2>Les tarifs par circuit</h2></div>
    <div class="deux-tab rise">
      <div><h3>Petits circuits</h3>${tableau('A', { voiture: 'gt3' })}</div>
      <div><h3>Grands circuits</h3>${tableau('B', { voiture: 'gt3' })}</div>
      <div><h3>Paul Ricard et Spa</h3>${tableau('C')}</div>
    </div>
    <div class="rise texte">
      <p>Pas de supplément de carburant à l'arrivée, pas de droits de piste en sus. Les formules peuvent se partager à plusieurs.</p>
      ${CTA3}
    </div>
  </div>
</section>

<section class="band" id="choisir">
  <div class="shell">
    <div class="hd rise"><h2>Trois questions pour choisir votre distance</h2></div>
    <div class="qa rise">
      <details><summary>Est-ce votre première fois sur circuit&nbsp;?<span class="pm data">+</span></summary><p class="ans">Si oui, 50 à 90 km suffisent largement : la fatigue arrive plus vite qu'on ne l'imagine. Si vous avez déjà roulé, 140 km laissent le temps de travailler un point précis après l'avoir identifié.</p></details>
      <details><summary>Voulez-vous travailler un objectif ou découvrir&nbsp;?<span class="pm data">+</span></summary><p class="ans">Découvrir tient en une demi-journée. Travailler un freinage ou un enchaînement demande de pouvoir le répéter : c'est à partir de 140 km que le débrief entre relais porte vraiment.</p></details>
      <details><summary>Roulez-vous seul ou à deux&nbsp;?<span class="pm data">+</span></summary><p class="ans">Les formules se partagent. À deux, chacun dispose de la moitié de la distance, d'où l'intérêt de monter d'un cran.</p></details>
    </div>
    <div class="rise texte">
      <p>Ces repères ne remplacent pas un échange : le choix dépend du circuit, de votre expérience et de ce que vous voulez en retirer. Un appel de trois minutes tranche mieux qu'un tableau.</p>
      ${CTA3}
    </div>
  </div>
</section>`,
    faq: [
      ['Faut-il une licence ou une expérience du circuit&nbsp;?',
       "Non. Un permis B en cours de validité suffit, et le moniteur cale le rythme sur le vôtre. Aucune licence sportive n'est demandée."],
      ['La voiture est-elle assurée sur circuit&nbsp;?',
       "Oui, l'assurance est comprise sur les petits et les grands circuits. Une caution est demandée : son montant et les conditions vous sont donnés avant de confirmer."],
      ['Peut-on louer la GT3 sans moniteur&nbsp;?',
       "Non. Le moniteur fait partie de la prestation et son tarif est déjà compris dans le prix affiché : c'est ce qui distingue ce roulage d'une location sèche."],
      ['Quelle différence avec une location de Porsche pour la route&nbsp;?',
       "Tout : la voiture est préparée et chaussée pour la piste, elle roule sur circuit fermé avec un moniteur, et le tarif comprend le carburant et l'accès à la piste. Elle ne sort pas sur route ouverte."],
    ],
  },

  /* ──────────── fille : Île-de-France ──────────────────────────────────── */
  {
    url: '/stage-de-pilotage/ile-de-france/',
    title: 'Stage de pilotage en Île-de-France, GT3 ou M3 | DRS Experience',
    description:
      `Stage de pilotage près de Paris, à La Ferté-Gaucher ou aux Écuyers, en BMW M3 (dès ${M3A}) ou en Porsche 911 GT3 (dès ${GTA}), moniteur à bord.`,
    fil: [{ nom: 'Stage de pilotage sur circuit', url: '/stage-de-pilotage/' }, { nom: 'Île-de-France' }],
    service: true,
    corps: `
<section class="band">
  <div class="shell">
    <p class="label rise">Seine-et-Marne · La Ferté-Gaucher</p>
    <h1 class="rise">Stage de pilotage en Île-de-France</h1>
    <div class="brief rise">
      <p>Rouler près de Paris sans y passer la journée de route : le circuit de <b>La Ferté-Gaucher</b>, en Seine-et-Marne, est à une heure de l'est parisien. Vous y roulez en <a href="/experience-bmw/">BMW M3</a> ou en <a href="/location-porsche-gt3/">Porsche 911 GT3</a>, de 30 à 200 km.</p>
      <div class="keys">
        <span class="key"><b>1 h</b> de l'est parisien</span>
        <span class="key">M3 dès <b>${M3A}</b>, GT3 dès <b>${GTA}</b></span>
        <span class="key">Moniteur <b>sur tous les tours</b></span>
      </div>
      ${CTA('Réserver', null, 'la-ferte-gaucher')}
    </div>
    <nav class="toc rise" aria-label="Sommaire">
      <p>Sur cette page</p>
      <ol>
        <li><a href="#marche">Ce que vend le marché francilien</a></li>
        <li><a href="#la-ferte">La Ferté-Gaucher, et l'autre option à 1 h 15</a></li>
        <li><a href="#journee">Comment se passe le roulage</a></li>
        <li><a href="#tarifs-idf">Les tarifs</a></li>
      </ol>
    </nav>
  </div>
</section>

<section class="band" id="marche">
  <div class="shell">
    <div class="hd rise"><h2>Ce que vend le marché francilien</h2></div>
    <div class="rise texte">
      <p>Cherchez « stage de pilotage en Île-de-France » et vous trouverez surtout du <b>multivolant</b> : deux à quatre GT essayées dans la même session, quelques tours chacune, entre 34 et 416 € selon la formule, sur les circuits de La Ferté-Gaucher ou de Trappes. S'y ajoutent le drift, le rallye et la monoplace découverte.</p>
      <p>C'est un bon produit pour comparer des voitures une fois dans sa vie. Ce n'en est pas un pour progresser : on ne répète rien, on ne mesure rien, et le moniteur change de passager toutes les vingt minutes.</p>
      <p>Nous faisons l'inverse : <b>vous choisissez une voiture et vous la gardez</b>, avec le même moniteur. Moins de variété, beaucoup plus de kilomètres.</p>
    </div>
  </div>
</section>

<section class="band" id="la-ferte">
  <div class="shell">
    <div class="hd rise"><h2>La Ferté-Gaucher, et l'autre option à 1 h 15</h2></div>
    <div class="duo flat rise" style="aspect-ratio:16/9;max-width:760px">
      <img src="/assets/circuit-la-ferte-gaucher.webp" alt="Voiture de course sur circuit, photo d'illustration" width="760" height="427" loading="lazy">
    </div>
    <div class="rise texte">
      <p><b>La Ferté-Gaucher (77)</b> est à une heure de Paris par la N4. Le tracé est technique et compte quatorze virages. Les dates sont sur la page du <a href="/circuits/la-ferte-gaucher/">circuit de La Ferté-Gaucher</a>.</p>
      <p>À 1 h 15 au nord-est, le <b>circuit des Écuyers</b> (02) offre un tracé plus vallonné, au même tarif. Voir le <a href="/circuits/les-ecuyers/">circuit des Écuyers</a>.</p>
    </div>
  </div>
</section>

<section class="band" id="journee">
  <div class="shell">
    <div class="hd rise"><h2>Comment se passe le roulage</h2></div>
    <div class="rise texte">
      <p>Accueil et briefing, puis un premier relais de reconnaissance : vous découvrez le tracé, le moniteur découvre votre conduite. À partir du deuxième relais, chaque session a un objectif — un freinage, une courbe, le placement du regard — et se termine par un débrief avant de repartir.</p>
      <p>Les relais durent une vingtaine de minutes, ce qui est la limite au-delà de laquelle la concentration baisse plus vite que le chrono ne descend. Entre deux, la voiture refroidit et vous aussi.</p>
      <p>Il n'y a rien à apporter d'autre que le permis, des vêtements couvrants et des chaussures fines. Le casque est fourni.</p>
    </div>
  </div>
</section>

<section class="band" id="tarifs-idf">
  <div class="shell">
    <div class="hd rise"><h2>Les tarifs</h2></div>
    <div class="rise">${tableau('A')}</div>
    <div class="rise texte">
      <p>Ces tarifs valent pour La Ferté-Gaucher et Les Écuyers. Pour comparer les formats, voyez la page <a href="/stage-de-pilotage/">stage de pilotage sur circuit</a>. Le parcours du moniteur est sur <a href="/le-moniteur/">sa page</a>.</p>
      ${CTA('Réserver', null, 'la-ferte-gaucher')}
    </div>
  </div>
</section>`,
    faq: [
      ['Quel est le circuit le plus proche de Paris&nbsp;?',
       "La Ferté-Gaucher, en Seine-et-Marne, à environ une heure de l'est parisien. Le circuit des Écuyers, dans l'Aisne, est à 1 h 15."],
      ['Peut-on venir en transports&nbsp;?',
       "Les circuits franciliens sont mal desservis : prévoyez une voiture ou un covoiturage. Dites-le-nous à la réservation, nous organisons souvent les arrivées entre participants du même jour."],
      ['Est-ce adapté à un débutant&nbsp;?',
       "Oui. La M3 se réserve dès 30 km, le moniteur reste à bord, et un permis B en cours de validité suffit."],
      ['Proposez-vous du multivolant comme les autres organisateurs&nbsp;?',
       "Non. Vous choisissez la BMW M3 ou la Porsche 911 GT3, et vous roulez avec elle du début à la fin."],
    ],
  },
  /* ───────────────────────── page légale ────────────────────────────────── */
  {
    url: '/mentions-legales/',
    title: 'Mentions légales | DRS Experience',
    description:
      "Mentions légales du site drs-experience.com : éditeur, hébergeur, données collectées par le formulaire de réservation, cookies, droits des visiteurs.",
    fil: [{ nom: 'Mentions légales' }],
    /* La page reste hors index tant que content/editeur.json est incomplet :
       mieux vaut une page légale non indexée qu'une page incomplète référencée. */
    noindex: !editeurComplet,
    corps: `
<section class="band">
  <div class="shell">
    <p class="label rise">Informations légales</p>
    <h1 class="rise">Mentions légales</h1>
    <div class="brief rise">
      <p>Informations publiées en application de l'article 6 III de la loi n°&nbsp;2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique, et du règlement (UE) 2016/679 (RGPD).</p>
      <p class="maj">Dernière mise à jour&nbsp;: 1<sup>er</sup> janvier 2027.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Éditeur du site</h2></div>
    <div class="rise texte">
      <p>Le site <b>drs-experience.com</b> est édité par&nbsp;:</p>
      <ul class="liste">
        <li><b>Dénomination sociale</b>&nbsp;: ${champ(editeur.denomination)}</li>
        <li><b>Forme juridique</b>&nbsp;: ${champ(editeur.formeJuridique)}</li>
        <li><b>Capital social</b>&nbsp;: ${champ(editeur.capital)}</li>
        <li><b>Siège social</b>&nbsp;: ${champ(editeur.siege)}</li>
        <li><b>Immatriculation</b>&nbsp;: ${editeur.rcsVille && sirenLisible ? `RCS ${champ(editeur.rcsVille)} ${sirenLisible}` : `RCS et numéro SIREN — ${champ('')}`}</li>
        <li><b>Numéro de TVA intracommunautaire</b>&nbsp;: ${champ(editeur.tva)}</li>
        <li><b>Directeur de la publication</b>&nbsp;: ${champ(editeur.directeurPublication)}</li>
        <li><b>Téléphone</b>&nbsp;: <a href="tel:+33638685961">06 38 68 59 61</a></li>
        <li><b>Adresse électronique de contact</b>&nbsp;: ${champ(editeur.email)}</li>
      </ul>
      <p>Les prestations de conduite accompagnée sur circuit sont encadrées par un moniteur professionnel&nbsp;: <b>Guillaume Léger</b>. Le détail de ses qualifications figure sur la page <a href="/le-moniteur/">Le moniteur</a>.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Hébergeur</h2></div>
    <div class="rise texte">
      <p>Le site est hébergé par&nbsp;:</p>
      <ul class="liste">
        <li><b>Vercel Inc.</b></li>
        <li>440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis</li>
        <li>Contact publié pour les questions relatives aux données&nbsp;: <a href="mailto:privacy@vercel.com">privacy@vercel.com</a></li>
      </ul>
      <p class="src">Coordonnées relevées le 12 novembre 2026 sur <a href="https://vercel.com/legal/privacy-policy" rel="nofollow noopener">vercel.com/legal/privacy-policy</a> (mise à jour du 1<sup>er</sup> juin 2026). L'hébergeur ne publie pas de numéro de téléphone sur ses pages légales.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Propriété intellectuelle</h2></div>
    <div class="rise texte">
      <p>L'ensemble des éléments de ce site — textes, photographies, mise en page, code — est protégé par le droit d'auteur. Toute reproduction ou représentation, totale ou partielle, sans autorisation écrite préalable de l'éditeur est interdite.</p>
      <p>Les marques et dénominations citées, notamment <b>Porsche</b>, <b>BMW</b> et les noms des circuits, appartiennent à leurs titulaires respectifs. Leur mention est strictement descriptive&nbsp;: elle sert à désigner les véhicules utilisés et les lieux où se déroulent les prestations, et n'implique ni partenariat, ni affiliation, ni approbation de la part de ces titulaires.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Données personnelles</h2></div>
    <div class="rise texte">
      <p><b>Ce que le formulaire de réservation collecte.</b> La voiture, le circuit, la distance et la date choisis, puis prénom, nom, adresse électronique, numéro de téléphone, expérience du circuit, souplesse sur la date, nombre d'accompagnants, et le message libre que vous choisissez d'écrire. Aucun autre champ n'est demandé, et aucune donnée bancaire ne transite par ce site&nbsp;: la demande de réservation ne déclenche aucun paiement en ligne.</p>
      <p><b>Pourquoi.</b> Traiter votre demande de réservation, vous recontacter pour la confirmer, et organiser la journée sur le circuit. Base légale&nbsp;: l'exécution du contrat, ou les mesures précontractuelles prises à votre demande (article 6.1.b du RGPD).</p>
      <p><b>À qui elles sont transmises.</b> Votre demande est lue par l'équipe DRS Experience, par le moniteur et par le prestataire qui gère le site. Elle passe par les prestataires techniques suivants&nbsp;:</p>
      <ul class="liste">
        <li><b>Notion Labs, Inc.</b> (États-Unis) — enregistrement de la demande de réservation&nbsp;;</li>
        <li><b>Google</b> — envoi des courriels de confirmation&nbsp;;</li>
        <li><b>Vercel Inc.</b> — hébergement du site, journaux techniques et, si vous l'acceptez, mesure d'audience.</li>
      </ul>
      <p>Ces prestataires sont établis hors de l'Union européenne ou y recourent à des infrastructures situées hors de l'Union&nbsp;: vos données font donc l'objet d'un transfert hors UE, encadré par les clauses contractuelles types de la Commission européenne.</p>
      <p><b>Protection contre les abus.</b> Pour empêcher l'envoi massif de fausses demandes, votre adresse IP et votre adresse électronique sont comptabilisées de façon temporaire, dans la mémoire du serveur&nbsp;: au plus 5 envois par adresse IP sur 10 minutes et 3 par adresse électronique sur une heure. Ces compteurs expirent d'eux-mêmes au terme de ces durées.</p>
      <p><b>Durée de conservation</b> de la demande de réservation&nbsp;: ${champ(editeur.conservation)}.</p>
      <p><b>Vos droits.</b> Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité sur vos données. Pour les exercer, appelez le <a href="tel:+33638685961">06 38 68 59 61</a>${editeur.email ? ` ou écrivez à ${champ(editeur.email)}` : ''}, en précisant le nom et la date de votre demande de réservation. Vous pouvez également introduire une réclamation auprès de la <a href="https://www.cnil.fr" rel="nofollow noopener">CNIL</a>.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise" id="mesure"><h2>Cookies et mesure d'audience</h2></div>
    <div class="rise texte">
      <p><b>Ce site ne dépose aucun cookie de mesure d'audience ni de publicité.</b></p>
      <p><b>Mesure d'audience.</b> Si vous l'acceptez dans le bandeau, et seulement dans ce cas, l'outil Vercel Web Analytics compte les pages vues et les demandes de réservation envoyées. Il enregistre la page, la provenance, le pays et la ville approximatifs, l'appareil et le navigateur, sans cookie et sans votre nom ni vos coordonnées. Le contenu de votre demande ne lui est jamais transmis.</p>
      <p>Votre choix est gardé dans votre navigateur, sur cet appareil. Vous pouvez le changer à tout moment&nbsp;: <button type="button" class="btn btn-2" id="ckRevoir">Modifier mon choix</button></p>
      <p><b>Contenus chargés chez des tiers.</b> Les polices de caractères sont chargées depuis les serveurs de Google (Google Fonts)&nbsp;: votre navigateur lui transmet votre adresse IP à cette occasion. Les vidéos du moniteur viennent d'Instagram et ne se chargent que si vous cliquez pour les lire&nbsp;; Instagram peut alors déposer ses propres cookies.</p>
    </div>
  </div>
</section>

<section class="band">
  <div class="shell">
    <div class="hd rise"><h2>Médiation de la consommation et litiges</h2></div>
    <div class="rise texte">
      <p>Conformément à l'article L.&nbsp;612-1 du code de la consommation, tout consommateur a le droit de recourir gratuitement à un médiateur de la consommation en vue de la résolution amiable d'un litige l'opposant à un professionnel. Médiateur compétent pour l'éditeur&nbsp;: ${champ(editeur.mediateur)}.</p>
      <p>Le présent site est soumis au droit français.</p>
    </div>
  </div>
</section>
`,
  },
];
