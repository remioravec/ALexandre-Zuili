import catalogue from '../../content/catalogue.json';

/**
 * Voitures, circuits, paliers et grilles tarifaires.
 *
 * Source UNIQUE : content/catalogue.json. Ce module en tire les règles côté
 * serveur (il FAIT AUTORITÉ sur le prix), `npm run pages` y puise les pages
 * et injecte la même donnée dans public/assets/site.js. Un prix ne se
 * corrige donc qu'à un seul endroit.
 *
 * Pour passer aux prix barrés des affiches de décembre 2026 :
 * `"tarifEnVigueur": "normal"`, puis `npm run pages`.
 *
 * Le front identifie un circuit par son NOM affiché, la base Notion par un
 * Select dont la valeur doit correspondre à ce même nom ou au slug.
 */

export type Palier = 'A' | 'B' | 'C';
export type Voiture = 'gt3' | 'bmw';

export type SlugCircuit = keyof typeof catalogue.circuits;
type FicheCircuit = { nom: string; palier: Palier };
export const CIRCUITS = catalogue.circuits as unknown as Record<SlugCircuit, FicheCircuit>;

export const NOM_VOITURE: Record<Voiture, string> = {
  gt3: catalogue.voitures.gt3.nom,
  bmw: catalogue.voitures.bmw.nom,
};

type Ligne = { km: number; prix: number; normal?: number; nom?: string; format?: string };
type Grille = Partial<Record<Palier, Ligne[]>>;
const GRILLES: Record<Voiture, Grille> = {
  gt3: catalogue.voitures.gt3.paliers,
  bmw: catalogue.voitures.bmw.paliers,
};

export function compris(palier: Palier): string {
  return catalogue.paliers[palier].compris.join(' · ');
}

export type Offre = { km: number; prix: number; nom: string; format?: string };

/** Liste vide quand la voiture n'est pas proposée sur ce palier (M3 à Spa). */
export function offres(palier: Palier, voiture: Voiture = 'gt3'): Offre[] {
  const normal = catalogue.tarifEnVigueur === 'normal';
  return (GRILLES[voiture][palier] ?? []).map((l) => ({
    km: l.km,
    prix: normal ? (l.normal ?? l.prix) : l.prix,
    nom: l.nom ?? `${l.km} km`,
    ...(l.format ? { format: l.format } : {}),
  }));
}

/**
 * Le tarif n'est JAMAIS reçu du client : il est recalculé ici à partir de la
 * voiture, du circuit et de la distance. `null` si le km n'existe pas —
 * l'appelant répond 422, il ne prend pas le palier voisin.
 */
export function tarif(palier: Palier, km: number, voiture: Voiture = 'gt3'): Offre | null {
  return offres(palier, voiture).find((o) => o.km === km) ?? null;
}

/**
 * La base Notion n'orthographie pas les circuits comme le site. Relevé du
 * 18/09/2026 sur « Agenda trackdays » : 12 valeurs, dont 6 seulement
 * correspondent à un circuit du site.
 *
 * Les six autres — Barcelona-Catalunya, Hockenheim, Monza, Nürburgring
 * Nordschleife, Val de Vienne, Le Mans - Tracé des 24H — ne sont pas
 * proposées sur le site : elles sont ignorées et journalisées, jamais
 * rattachées de force à un circuit voisin.
 *
 * À l'inverse, La Ferté-Gaucher et Les Écuyers sont proposés par le site
 * mais n'ont AUCUNE ligne dans la base : ils ne sortiront jamais du
 * sélecteur tant qu'aucune date n'y est saisie.
 */
export const ALIAS_CIRCUIT: Record<string, SlugCircuit> = {
  'Le Mans - Bugatti': 'le-mans-bugatti',
  'Paul Ricard': 'le-castellet',
  'Spa - Francorchamps': 'spa-francorchamps',
  'Magny-Cours': 'magny-cours',
  'Dijon-Prenois': 'dijon-prenois',
  Clastres: 'clastres',
};

const PAR_NOM = new Map<string, SlugCircuit>(
  (Object.keys(CIRCUITS) as SlugCircuit[]).map((slug) => [CIRCUITS[slug].nom, slug]),
);

export type CircuitResolu = { slug: SlugCircuit; nom: string; palier: Palier };

/**
 * Résout un slug OU un nom affiché. Retourne `null` sur une valeur inconnue :
 * jamais de palier par défaut, contrairement au front qui retombe sur « B »
 * pour l'affichage.
 */
export function resoudreCircuit(valeur: string): CircuitResolu | null {
  const brut = valeur.trim();
  const direct = (CIRCUITS as Record<string, { nom: string; palier: Palier } | undefined>)[brut];
  if (direct) return { slug: brut as SlugCircuit, nom: direct.nom, palier: direct.palier };

  const parNom = PAR_NOM.get(brut);
  if (parNom) {
    return { slug: parNom, nom: CIRCUITS[parNom].nom, palier: CIRCUITS[parNom].palier };
  }

  const alias = ALIAS_CIRCUIT[brut];
  if (alias) {
    return { slug: alias, nom: CIRCUITS[alias].nom, palier: CIRCUITS[alias].palier };
  }
  return null;
}
