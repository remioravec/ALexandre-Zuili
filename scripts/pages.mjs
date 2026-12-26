/**
 * Générateur du site.
 *
 *   npm run pages
 *
 * 1. injecte content/catalogue.json (voitures, circuits, prix) dans l'accueil,
 *    entre les repères <!-- gen:x -->, et dans public/assets/site.js ;
 * 2. écrit les autres pages (content/pages.mjs). L'en-tête, le pied, le tunnel
 *    de réservation et le bouton d'appel sont DÉCOUPÉS dans index.html, jamais
 *    recopiés ;
 * 3. écrit le sitemap, la page 404 et la liste des adresses servies, lue par
 *    next.config.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pages } from '../content/pages.mjs';
import { GEN, donneesFront } from '../content/blocs.mjs';

const RACINE = path.resolve(import.meta.dirname, '..');
const PUB = path.join(RACINE, 'public');
const SITE = 'https://drs-experience.com';

const lire = (p) => fs.readFileSync(path.join(PUB, p), 'utf8');
const empreinte = (p) => crypto.createHash('sha256').update(lire(p)).digest('hex').slice(0, 8);

const ecrire = (p, t) => {
  const f = path.join(PUB, p);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, t);
};

/* ── 1. le catalogue dans site.js, puis dans l'accueil ────────────────── */
ecrire('assets/site.js', lire('assets/site.js').replace(
  /\/\*<donnees>\*\/[\s\S]*?\/\*<\/donnees>\*\//,
  () => `/*<donnees>*/window.DRS=${donneesFront};/*</donnees>*/`,
));
const vus = new Set();
const index = lire('index.html').replace(/<!-- gen:([a-z-]+) -->[\s\S]*?<!-- \/gen:\1 -->/g, (_, k) => {
  if (!GEN[k]) throw new Error(`repère inconnu dans index.html : ${k}`);
  vus.add(k);
  return `<!-- gen:${k} -->${GEN[k]()}<!-- /gen:${k} -->`;
});
for (const k of Object.keys(GEN)) if (!vus.has(k)) throw new Error(`repère absent d'index.html : ${k}`);
const vCss = empreinte('assets/site.css');
const vJs = empreinte('assets/site.js');

/** Découpe un morceau d'index.html entre deux repères, bornes comprises. */
function morceau(debut, fin) {
  const i = index.indexOf(debut);
  const j = index.indexOf(fin, i);
  if (i < 0 || j < 0) throw new Error(`repère introuvable : ${debut}`);
  return index.slice(i, j + fin.length);
}

const ENTETE = index.slice(index.indexOf('<header class="top" id="top">'), index.indexOf('<main id="main">'));
const PIED = morceau('<footer>', '</footer>');
const APPEL = morceau('<a class="callfab"', '</a>');
const TUNNEL = morceau('<div class="rv-veil"', '<!-- /tunnel -->');
const LECTEUR = morceau('<div class="igbox" id="igbox"', '<!-- /lecteur -->');
const COOKIE = morceau('<div class="cookie" id="cookie"', '<!-- /cookie -->');

/** Sur une page réelle, une ancre de l'accueil doit y ramener. */
const ancresVersAccueil = (h) =>
  h.replace(/href="#(?!main\b)([a-z0-9-]+)"/g, 'href="/#$1"');

const echappe = (t) => t.replace(/&nbsp;/g, '\u00a0').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function faqJsonLd(faq) {
  return {
    '@type': 'FAQPage',
    mainEntity: faq.map(([q, r]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: r.replace(/<[^>]+>/g, '') },
    })),
  };
}

function rendre(p) {
  const url = `${SITE}${p.url}`;
  const graphe = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE}/` },
        ...p.fil.map((f, i) => ({
          '@type': 'ListItem',
          position: i + 2,
          name: f.nom,
          ...(f.url ? { item: `${SITE}${f.url}` } : {}),
        })),
      ],
    },
    {
      '@type': 'WebPage',
      '@id': url,
      name: p.title,
      inLanguage: 'fr-FR',
      isPartOf: { '@type': 'WebSite', url: `${SITE}/` },
      ...(p.service ? { about: { '@id': `${SITE}/#service` } } : {}),
    },
    ...(p.faq?.length ? [faqJsonLd(p.faq)] : []),
  ];

  if (!p.faq) {
    const qr = [...p.corps.matchAll(/<summary>([\s\S]*?)<span[\s\S]*?<p class="ans">([\s\S]*?)<\/p>/g)];
    if (qr.length) graphe.push(faqJsonLd(qr.map((m) => [m[1].replace(/&nbsp;/g, ' '), m[2].replace(/&nbsp;/g, ' ')])));
  }
  if (p.graphe) graphe.push(...p.graphe);

  const fil = `<nav class="crumb" aria-label="Fil d'ariane"><div class="shell"><ol>
    <li><a href="/">Accueil</a></li>
    ${p.fil.map((f, i) => (i === p.fil.length - 1
      ? `<li><span aria-current="page">${echappe(f.nom)}</span></li>`
      : `<li><a href="${f.url}">${echappe(f.nom)}</a></li>`)).join('\n    ')}
  </ol></div></nav>`;

  const faq = p.faq?.length
    ? `<section class="band faq-sec" id="faq-page">
  <div class="shell">
    <div class="hd rise"><h2>${echappe(p.faqTitre ?? 'Questions fréquentes')}</h2></div>
    <div class="qa rise">
      ${p.faq.map(([q, r]) => `<details><summary>${echappe(q)}<span class="pm data">+</span></summary><p class="ans">${r}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>`
    : '';

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${echappe(p.title)}</title>
<meta name="description" content="${echappe(p.description)}">
${p.erreur ? '' : `<link rel="canonical" href="${url}">`}
<meta name="robots" content="${p.noindex ? 'noindex,follow' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#141A16">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="DRS Experience">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${echappe(p.title)}">
<meta property="og:description" content="${echappe(p.description)}">
<meta property="og:image" content="${SITE}/og-drs-experience.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/og-drs-experience.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=${vCss}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graphe })}</script>
</head>
<body class="page">
<a class="skip" href="#main">Aller au contenu</a>

${ancresVersAccueil(ENTETE)}
${fil}
<main id="main">
${p.corps.trim().replaceAll('href="#reserver"', 'href="/#reserver"')}
${faq}
</main>

${ancresVersAccueil(PIED)}
${ancresVersAccueil(APPEL)}
${p.corps.includes('data-ig=') ? LECTEUR : ''}
${TUNNEL}
${COOKIE}
<script src="/assets/site.js?v=${vJs}" defer></script>
</body>
</html>
`;
}

/* ── 2. écriture des pages ────────────────────────────────────────────── */
const jour = new Date().toISOString().slice(0, 10);
const ancien = lire('sitemap.xml');
const sansVersion = (h) => h.replace(/\?v=[a-f0-9]+/g, '');
/** La date du sitemap ne bouge que si la page a vraiment changé. */
function maj(url, avant, apres) {
  const d = ancien.match(new RegExp(`<loc>${SITE}${url}</loc>\\s*<lastmod>([^<]+)`))?.[1];
  return d && sansVersion(avant) === sansVersion(apres) ? d : jour;
}

const versionne = index
  .replace(/\/assets\/site\.css(\?v=[a-f0-9]+)?/g, `/assets/site.css?v=${vCss}`)
  .replace(/\/assets\/site\.js(\?v=[a-f0-9]+)?/g, `/assets/site.js?v=${vJs}`);
const urls = [['/', maj('/', lire('index.html'), versionne)]];
ecrire('index.html', versionne);

for (const p of pages) {
  const f = `${p.url.slice(1)}index.html`;
  const avant = fs.existsSync(path.join(PUB, f)) ? lire(f) : '';
  const html = rendre(p);
  if (!p.noindex) urls.push([p.url, maj(p.url, avant, html)]);
  ecrire(f, html);
  console.log(`  ${p.url.padEnd(38)} ${(Buffer.byteLength(html) / 1024).toFixed(1)} Ko`);
}

/* ── 3. sitemap, 404, adresses servies ────────────────────────────────── */
ecrire('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);

const html404 = rendre({
  url: '/', erreur: true, noindex: true, title: 'Page introuvable | DRS Experience',
  description: "Cette page n'existe pas ou plus.", fil: [{ nom: 'Page introuvable' }],
  corps: `<section class="band"><div class="shell"><h1>Page introuvable</h1>
<div class="brief"><p>Cette adresse n'existe pas ou plus. Vous cherchez sans doute une voiture, un circuit ou une date.</p>
<p class="pcta"><a class="btn btn-1" href="#reserver">Réserver une date</a> <a class="btn btn-2" href="/circuits/">Voir les circuits</a></p></div></div></section>`,
});
fs.writeFileSync(path.join(RACINE, 'content/genere.json'), JSON.stringify({ urls: pages.map((p) => p.url), html404 }));

console.log(`\n${pages.length} page(s) · css ?v=${vCss} · js ?v=${vJs}`);
