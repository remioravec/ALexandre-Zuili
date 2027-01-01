import fs from 'node:fs';

/**
 * Identité de l'éditeur, lue dans content/editeur.json : SEUL endroit à remplir.
 *
 * Un champ vide s'affiche « à compléter » et garde la page légale en noindex.
 * Dès que tout est rempli, `npm run pages` l'ouvre à l'indexation et l'ajoute
 * au sitemap. Rien n'est jamais deviné ; seules les erreurs de saisie (SIREN,
 * TVA) arrêtent la génération.
 */
const f = JSON.parse(fs.readFileSync(new URL('./editeur.json', import.meta.url), 'utf8'));

const chiffres = (s) => s.replace(/\D/g, '');
function luhn(n) {
  let t = 0;
  [...n].reverse().forEach((c, i) => {
    let v = Number(c);
    if (i % 2) v = v > 4 ? v * 2 - 9 : v * 2;
    t += v;
  });
  return t % 10 === 0;
}

const siren = chiffres(f.siren);
if (f.siren && (siren.length !== 9 || !luhn(siren))) throw new Error(`editeur.json : SIREN invalide « ${f.siren} »`);
if (f.tva && siren) {
  const attendu = `FR${String((12 + 3 * (Number(siren) % 97)) % 97).padStart(2, '0')}${siren}`;
  // Une société sans numéro attribué s'écrit en toutes lettres (« non assujettie… »).
  if (/^FR/i.test(f.tva) && f.tva.replace(/\s/g, '').toUpperCase() !== attendu) {
    throw new Error(`editeur.json : la TVA ne correspond pas au SIREN (attendu ${attendu})`);
  }
}

const echappe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const champ = (v) => (v.trim() ? echappe(v.trim()) : '<b class="acompleter">à compléter</b>');

export const editeur = f;
export const sirenLisible = siren.replace(/(\d{3})(?=\d)/g, '$1 ');
export const editeurComplet = Object.values(f).every((v) => v.trim() !== '');
