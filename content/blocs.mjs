/**
 * Morceaux de page tirés de content/catalogue.json.
 *
 * Tout ce qui porte un prix, une distance, un circuit ou une voiture passe
 * par ici : l'accueil (entre ses repères <!-- gen:… -->), les pages réelles
 * et le tunnel. Corriger le catalogue puis lancer `npm run pages`.
 */
import fs from 'node:fs';

const brut = JSON.parse(fs.readFileSync(new URL('./catalogue.json', import.meta.url), 'utf8'));
const SITE = 'https://drs-experience.com';

/** Grilles au tarif en vigueur : c'est la seule lecture de `prix`/`normal`. */
const voitures = Object.fromEntries(
  Object.entries(brut.voitures).map(([k, v]) => [
    k,
    {
      ...v,
      paliers: Object.fromEntries(
        Object.entries(v.paliers).map(([p, l]) => [
          p,
          l.map(({ normal, prix, ...o }) => ({
            ...o,
            prix: brut.tarifEnVigueur === 'normal' ? (normal ?? prix) : prix,
          })),
        ]),
      ),
    },
  ]),
);
export const catalogue = { voitures, circuits: brut.circuits, paliers: brut.paliers };

/** Ce que le navigateur reçoit, injecté dans public/assets/site.js. */
export const donneesFront = JSON.stringify({
  voitures: Object.fromEntries(
    Object.entries(voitures).map(([k, v]) => [k, { nom: v.nom, court: v.court, paliers: v.paliers }]),
  ),
  circuits: Object.fromEntries(
    Object.entries(brut.circuits).map(([k, c]) => [k, { nom: c.nom, court: c.court, palier: c.palier, longueur: c.longueur }]),
  ),
  compris_par: Object.fromEntries(Object.entries(brut.paliers).map(([k, p]) => [k, p.compris])),
});

export const eur = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}\u00a0€`;
export const longueur = (c) => `${String(c.longueur).replace('.', ',')} km`;
export const des = (voiture, palier) => voitures[voiture].paliers[palier]?.[0]?.prix ?? null;
export const urlCircuit = (slug) => (brut.circuits[slug].sansPage ? `/circuits/#${slug}` : `/circuits/${slug}/`);

const tous = Object.entries(brut.circuits);
const FLECHE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

const prixCourts = (c) => {
  const m3 = des('bmw', c.palier);
  return `${m3 ? `M3 dès <em>${eur(m3)}</em> · ` : ''}GT3 dès <em>${eur(des('gt3', c.palier))}</em>`;
};

/** Tableau distance × voiture d'un palier. */
export function tableau(palier, { voiture, slug } = {}) {
  const cols = (voiture ? [voiture] : ['bmw', 'gt3']).filter((v) => voitures[v].paliers[palier]);
  const kms = [...new Set(cols.flatMap((v) => voitures[v].paliers[palier].map((o) => o.km)))].sort((a, b) => a - b);
  const c = slug && brut.circuits[slug];
  const cellule = (v, km) => {
    const o = voitures[v].paliers[palier].find((x) => x.km === km);
    return o ? `<td>${eur(o.prix)}${o.format ? `<small>${o.format}</small>` : ''}</td>` : '<td class="non">Non proposé</td>';
  };
  const ou = c ? c.court : tous.filter(([, x]) => x.palier === palier).map(([, x]) => x.court).join(', ');
  return `<div class="tarifs">
  <table>
    <caption>${ou}. Prix TTC, ${brut.paliers[palier].compris.map((x) => x.toLowerCase()).join(', ')} compris.</caption>
    <thead><tr><th scope="col">Au volant</th>${cols.map((v) => `<th scope="col">${voitures[v].court}</th>`).join('')}</tr></thead>
    <tbody>
${kms.map((km) => `      <tr><th scope="row">${km} km${c ? `<small>≈ ${Math.round(km / c.longueur)} tours</small>` : ''}</th>${cols.map((v) => cellule(v, km)).join('')}</tr>`).join('\n')}
    </tbody>
  </table>
</div>`;
}

export const listeCompris = (palier = 'A') =>
  `<ul class="liste">\n${brut.paliers[palier].compris.map((x) => `  <li><b>${x}</b></li>`).join('\n')}\n</ul>`;

/* ── cartes ──────────────────────────────────────────────────────────── */
export function cartesCircuits(slugs = tous.map(([s]) => s)) {
  return `<div class="tracks">${slugs
    .map((s) => {
      const c = brut.circuits[s];
      return `<article class="tk" id="${s}"><span class="duo"><img src="/assets/${c.photo}" alt="${c.alt}" loading="lazy" width="760" height="427"></span>${c.reelle ? '<span class="badge">Photo réelle</span>' : ''}<div class="txt"><h3>${c.sansPage ? c.court : `<a href="${urlCircuit(s)}">${c.court}</a>`}</h3><span class="co">${c.lieu}</span><span class="spec"><span><i></i>${longueur(c)}</span><span><i></i>${c.virages} virages</span></span><span class="tar">${prixCourts(c)}</span><span class="pro" data-prochaine="${s}">Dates en ligne</span><a class="btn btn-1" href="#reserver" data-circuit="${s}" aria-label="Réserver à ${c.court}">Réserver</a></div></article>`;
    })
    .join('')}</div>`;
}

function carteVoiture(v, { etiquette, points, lien }) {
  const x = voitures[v];
  return `<article class="vcar">
        <span class="vcar-ph"><img src="/assets/${x.photo}" alt="${x.alt}" loading="lazy" width="1600" height="900"></span>
        <div class="vcar-bd">
          <p class="vlbl">${etiquette}</p>
          <h3>${x.nom}</h3>
          <p class="vprix"><b>dès ${eur(des(v, 'A'))}</b> <span>les ${x.paliers.A[0].km} km au volant</span></p>
          <ul class="liste">
${points.map((p) => `            <li>${p}</li>`).join('\n')}
          </ul>
          <p class="pcta"><a class="btn btn-1" href="#reserver" data-voiture="${v}">Réserver la ${v === 'gt3' ? 'GT3' : 'M3'}</a> <a class="btn btn-2" href="${x.url}">${lien}</a></p>
        </div>
      </article>`;
}

/* ── repères de l'accueil ────────────────────────────────────────────── */
const plage = (v, p) => {
  const l = voitures[v].paliers[p];
  return `${l[0].km} à ${l.at(-1).km} km`;
};

export const GEN = {
  'menu-circuits': () =>
    tous
      .map(([s, c]) => `<a class="mc" href="${urlCircuit(s)}"><span class="lab"><b>${c.court}</b><span>${prixCourts(c)}</span></span><span class="km">${longueur(c)}</span></a>`)
      .join(''),
  'tiroir-circuits': () =>
    tous
      .map(([s, c]) => `<a class="dc" href="${urlCircuit(s)}"><span class="lab"><b>${c.court}</b><span>${prixCourts(c)}</span></span><span class="km">${longueur(c)}</span></a>`)
      .join(''),
  'menu-voitures': () =>
    Object.values(voitures)
      .map((x) => `<a class="mv" href="${x.url}"><img src="/assets/${x.photo}" alt="" loading="lazy" width="480" height="270"><span class="in"><b>${x.nom}</b><span>dès ${eur(x.paliers.A[0].prix)} les ${x.paliers.A[0].km} km</span></span></a>`)
      .join(''),
  'tiroir-voitures': () =>
    Object.values(voitures)
      .map((x) => `<a href="${x.url}">${x.nom} <span class="pr">dès ${eur(x.paliers.A[0].prix)}</span></a>`)
      .join(''),
  'rapide-voitures': () =>
    ['gt3', 'bmw']
      .map((v, i) => {
        const x = voitures[v];
        return `<label class="rap-v"><input type="radio" name="rapv" value="${v}"${i ? '' : ' checked'}><span class="face"><img src="/assets/${x.photo}" alt="${x.alt}" ${i ? '' : 'fetchpriority="high" '}width="1600" height="900"><span class="tx"><b>${x.court}</b><span>dès ${eur(x.paliers.A[0].prix)}</span></span><span class="rd" aria-hidden="true"></span></span></label>`;
      })
      .join('\n          '),
  'rapide-circuits': () =>
    Object.entries(brut.paliers)
      .map(([p, x]) => `<optgroup label="${x.titre}">${tous.filter(([, c]) => c.palier === p).map(([s, c]) => `<option value="${s}">${c.court}</option>`).join('')}</optgroup>`)
      .join(''),
  'cartes-voitures': () =>
    [
      carteVoiture('gt3', {
        etiquette: 'Atmosphérique · 510 ch',
        points: [
          `<b>${plage('gt3', 'A')}</b> sur petit circuit, <b>${plage('gt3', 'B')}</b> sur grand circuit`,
          'Ouverte sur les <b>huit circuits</b>',
          'Formules <b>à partager à plusieurs</b>',
        ],
        lien: 'Découvrir la GT3',
      }),
      carteVoiture('bmw', {
        etiquette: 'Aux couleurs de DRS Experience',
        points: [
          `<b>${plage('bmw', 'A')}</b> sur petit circuit, <b>${plage('bmw', 'B')}</b> sur grand circuit`,
          'Ouverte sur <b>six circuits</b>, de Clastres à Magny-Cours',
          `Le premier roulage commence à <b>${eur(des('bmw', 'A'))}</b>`,
        ],
        lien: 'Découvrir la M3',
      }),
    ].join('\n      '),
  'cartes-circuits': () => cartesCircuits(),
  'tarifs': () =>
    ['A', 'B'].map((p) => `<div><h3>${brut.paliers[p].titre}</h3>\n${tableau(p)}</div>`).join('\n      '),
  'tarif-c': () => {
    const c = voitures.gt3.paliers.C;
    return `Paul Ricard et Spa-Francorchamps se réservent en Porsche GT3, de <b>${eur(c[0].prix)}</b> les ${c[0].km} km à <b>${eur(c.at(-1).prix)}</b> les ${c.at(-1).km} km.`;
  },
  'rv-circuits': () =>
    tous
      .map(([, c], i) => `<label><input type="radio" name="rvc" value="${c.nom}"${i ? '' : ' checked'}><span class="face"><span class="tx"><b>${c.court}</b><span>${c.lieu} · ${c.virages} virages</span></span><span class="km">${longueur(c)}</span><span class="rd"></span></span></label>`)
      .join(''),
  'rv-voitures': () =>
    ['gt3', 'bmw']
      .map((v, i) => `<label><input type="radio" name="rvv" value="${v}"${i ? '' : ' checked'}><span class="face"><span class="th"><img src="/assets/${voitures[v].photo}" alt="" loading="lazy" width="112" height="72"></span><span class="tx"><b>${voitures[v].court}</b><span>dès ${eur(des(v, 'A'))}</span></span><span class="rd"></span></span></label>`)
      .join(''),
  'jsonld': () => {
    const offresLd = Object.values(voitures).flatMap((x) =>
      ['A', 'B', 'C'].flatMap((p) =>
        (x.paliers[p] ?? []).map((o) => ({
          '@type': 'Offer',
          name: `${x.court}, ${o.km} km au volant (${brut.paliers[p].titre.toLowerCase()})`,
          price: String(o.prix),
          priceCurrency: 'EUR',
        })),
      ),
    );
    const org = { '@id': `${SITE}/#org` };
    return `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization', '@id': `${SITE}/#org`, name: 'DRS Experience', url: `${SITE}/`,
          description: "Location d'une Porsche 911 GT3 992.2 Touring et d'une BMW M3 F80 pour rouler sur circuit, avec coaching embarqué.",
          areaServed: [{ '@type': 'Country', name: 'France' }, { '@type': 'Country', name: 'Belgique' }],
          telephone: '+33638685961',
          contactPoint: { '@type': 'ContactPoint', telephone: '+33638685961', contactType: 'reservations', email: 'guillaume60leger@gmail.com', availableLanguage: ['fr'] },
        },
        { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, inLanguage: 'fr-FR', publisher: org },
        {
          '@type': 'Service', '@id': `${SITE}/#service`, name: 'Location de voiture sur circuit', serviceType: 'Location de voiture de piste avec moniteur',
          provider: org, employee: { '@id': `${SITE}/le-moniteur/#guillaume` },
          areaServed: tous.map(([, c]) => ({ '@type': 'Place', name: `Circuit ${c.court}` })),
          hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Formules de roulage', itemListElement: offresLd },
        },
        ...Object.values(voitures).map((x) => ({
          '@type': 'Vehicle', '@id': `${SITE}${x.url}#vehicule`, name: x.nom,
          brand: { '@type': 'Brand', name: x.nom.split(' ')[0] }, image: `${SITE}/assets/${x.photo}`,
        })),
      ],
    })}</script>`;
  },
};

/* ── questions de l'accueil : texte et balisage d'une seule source ───── */
const FAQ_ACCUEIL = [
  ['Faut-il déjà avoir roulé sur circuit ?', "Non. Un permis B en cours de validité suffit. Le moniteur est à bord et cale le rythme sur le vôtre."],
  ['GT3 ou M3 : laquelle choisir ?', `Pour une première fois ou un budget plus léger, la M3 démarre à ${eur(des('bmw', 'A'))} les ${voitures.bmw.paliers.A[0].km} km. La GT3 est la voiture d'exception : 510 ch atmosphériques, roues arrière directrices, dès ${eur(des('gt3', 'A'))} les ${voitures.gt3.paliers.A[0].km} km.`],
  ["Et si j'abîme la voiture ?", "L'assurance est comprise dans nos formules sur petits et grands circuits. Une caution est demandée. Son montant et les conditions vous sont donnés avant de confirmer la réservation : rien n'est engagé tant que vous ne les avez pas acceptés."],
  ['Quand est-ce que je paie ?', "Pas en ligne. Vous envoyez une demande, nous vérifions la voiture et la date, puis nous revenons vers vous sous 24 heures."],
  ["Peut-on l'offrir ?", "Oui, sous forme de bon valable un an. Le bénéficiaire choisit ensuite sa voiture, son circuit et sa date."],
];
GEN['faq'] = () =>
  FAQ_ACCUEIL.map(([q, r]) => `<details><summary>${q}<span class="pm data">+</span></summary><p class="ans">${r}</p></details>`).join('\n      ') +
  `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ_ACCUEIL.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) })}</script>`;
