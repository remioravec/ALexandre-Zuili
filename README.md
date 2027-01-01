# DRS Experience — drs-experience.com

Site de réservation de journées sur circuit : Porsche 911 GT3 (992.2) ou
BMW M3 F80, avec Guillaume Léger comme moniteur. État décrit : 1er janvier 2027.

Suivi des travaux : [ROADMAP.md](./ROADMAP.md) ·
hébergement et DNS : [HEBERGEMENT.md](./HEBERGEMENT.md) ·
mesure : [REPORTING-2026.md](./REPORTING-2026.md).

## Comment le site est fait

Next.js 15, App Router, **route handlers uniquement** : les pages sont des
fichiers statiques de `public/`, écrits par un script.

| Fichier | Rôle |
|---|---|
| `content/catalogue.json` | **seule source** des prix, distances, circuits et voitures |
| `content/blocs.mjs` | tableaux, cartes, questions fréquentes, données structurées |
| `content/editeur.json` | identité légale de l'éditeur, à remplir |
| `content/pages.mjs` | le contenu des pages intérieures |
| `content/gt3-details.html`, `content/moniteur.html` | deux longs contenus de page |
| `scripts/pages.mjs` | écrit les pages, le sitemap et `content/genere.json` |
| `public/index.html` | l'accueil, écrit à la main sauf entre `<!-- gen:x -->` et `<!-- /gen:x -->` |
| `public/assets/site.js`, `site.css` | un seul script, une seule feuille de style |
| `src/app/api/` | `GET /api/dates`, `POST /api/reservation` |
| `src/app/[...chemin]/route.ts` | la vraie page 404 |
| `src/lib/` | configuration, tarifs, Notion, agenda, courriels |
| `next.config.mjs` | redirections des anciennes adresses |

**Après toute modification de `content/`, lancer `npm run pages`** et
committer les fichiers produits. Ne jamais éditer une page de
`public/<page>/index.html` à la main : elle serait écrasée.

### Changer les prix
`"tarifEnVigueur": "prix"` affiche le prix à payer des affiches du 08/12/2026,
`"normal"` leur prix barré. Changer la valeur, puis `npm run pages`. Le serveur
lit le même fichier : le prix envoyé par le navigateur est toujours ignoré.

### Pièges connus
- Ne jamais déclarer une variable globale nommée `top`, `parent`, `name` ou
  `length` : le script entier tombe.
- Le Mans ne doit jamais apparaître comme **stage** (consigne du 08/12/2026) :
  location seulement, sans page dédiée.
- Vercel fige les variables d'environnement au lancement du build : attendre
  avant de déclencher un build après une modification.

## Réservation

| Route | Rôle |
|---|---|
| `GET /api/dates` | les dates Notion dont la case « DRS Expérience » est cochée, cache 5 min |
| `POST /api/reservation` | page Notion, courriel client, courriel interne |

- `src/lib/notion-map.ts` est le **seul** point de contact avec les noms de
  propriétés Notion.
- Une variable d'environnement absente fait répondre `503` avec son nom. La
  liste commentée est dans `.env.example`.
- Si `/api/dates` ne répond pas, le calendrier reste ouvert et le dit.
- Les courriels partent en SMTP Gmail. Gmail réécrit l'expéditeur avec le
  compte authentifié. Si `RESEND_API_KEY` est renseignée, Resend prend le relais.
- **Pour essayer, utiliser `npm run essai`** : vrai site, vraie route, doublures
  locales de Notion et du serveur d'e-mail.
- Un essai réel écrit dans Notion et **écrit aux trois destinataires
  internes** (`MAIL_INTERNAL`), client compris.
- Non branchés, dégradé prévu : agenda Google (`agenda: "absent"`) et Upstash
  (limitation de débit en mémoire, par instance). Si l'un des deux est activé,
  l'ajouter aux prestataires de `/mentions-legales/`.

## Mesure d'audience

Vercel Web Analytics, gratuit sur l'offre Hobby : 50 000 événements par mois,
collecte suspendue au-delà, jamais facturée, **un mois d'historique seulement**
(relever les chiffres chaque mois). Rien ne se charge avant l'accord donné dans
le bandeau. Une demande de réservation envoyée compte comme une page vue
`/demande-envoyee`.

`GA4_ID`, dans `public/assets/site.js`, ajoute Google Analytics 4 derrière le
même accord. Avant de le remplir, changer le texte du bandeau (GA4 dépose des
cookies), la clé `CLE` et la section « Cookies » des mentions légales.

## Mentions légales

Remplir `content/editeur.json`, puis `npm run pages`. Quand tous les champs
sont remplis, la page quitte le `noindex` et entre au sitemap toute seule. Un
SIREN faux ou une TVA qui ne correspond pas arrêtent la génération.

## Développement

```sh
npm install
npm run pages      # régénère les pages
npm run typecheck
npm run build
npm run essai      # après build : réservations M3 et GT3 de bout en bout, rien ne part
npm run indexnow   # après mise en ligne : signale les pages à Bing et autres
npm run dev        # http://localhost:3000
```

Production : branche `claude/vercel-setup-branding-hu3aks`, projet Vercel
`apex-drive`, déployée à chaque fusion.
