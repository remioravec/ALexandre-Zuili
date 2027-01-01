# Roadmap DRS Experience — clôture 2026

Suivi des travaux du site [drs-experience.com](https://drs-experience.com/).

**Pourquoi ce fichier.** Au 18/12/2026, la roadmap de ce client n'était suivie
nulle part : aucun espace « Alexandre Zuili » ni « DRS » dans l'outil
Attribution (12 espaces, vérifié), aucun projet correspondant dans SEO Monkey
(85 projets, vérifié), aucun fichier de suivi dans le dépôt. L'espace 451F
existe mais concerne l'expertise comptable, pas DRS — Alexandre Zuili y est
rattaché comme contact (`alexandre@451-f.com`, destinataire des demandes de
réservation), ce qui explique la confusion. Le suivi vit donc ici, à côté du
code, et chaque ligne « terminé » porte une URL vérifiable **en production**.

**Règle de statut.** Une ligne passe à **terminé** quand elle est déployée sur
le domaine réel *et* contrôlée au navigateur — pas sur une preview. Une ligne
qui attend quelqu'un d'autre reste **en attente**, avec le nom de ce qui
manque et auprès de qui.

| | |
|---|---|
| Dernière mise à jour | 01/01/2027 (clôture 2026, blocages repris un par un) |
| Production | `claude/vercel-setup-branding-hu3aks` → Vercel (projet `apex-drive`) |
| Novembre | **6 / 6 terminées** |
| Décembre | **20 lignes sur 23 terminées, closes ou contournées**, 3 en attente d'un tiers (D7, D11, D21) |

---

## Novembre 2026

| # | Tâche | Statut | Preuve |
|---|---|---|---|
| N1 | La case « DRS Expérience » de Notion décide seule de la mise en vente d'une date | **terminé** 12/11 | [PR #2](https://github.com/remioravec/ALexandre-Zuili/pull/2) · `/api/dates` sert 78 dates au 19/12 |
| N2 | Le tunnel n'affiche plus une liste de circuits qu'il corrige aussitôt | **terminé** 13/11 | [PR #3](https://github.com/remioravec/ALexandre-Zuili/pull/3) |
| N3 | Les circuits sans date ouverte restent affichés, grisés, « Nous consulter » | **terminé** 13/11 | [PR #4](https://github.com/remioravec/ALexandre-Zuili/pull/4) |
| N4 | Lot S45 : pages « location GT3 » et « stage de pilotage en Île-de-France » | **terminé** 16/11 | [PR #1](https://github.com/remioravec/ALexandre-Zuili/pull/1) · [/location-porsche-gt3/](https://drs-experience.com/location-porsche-gt3/) · [/stage-de-pilotage/ile-de-france/](https://drs-experience.com/stage-de-pilotage/ile-de-france/) |
| N5 | Bandeau de saison 2027, et deux défauts d'en-tête corrigés au passage | **terminé** 16/11 | [PR #6](https://github.com/remioravec/ALexandre-Zuili/pull/6) |
| N6 | Mentions légales | **terminé** 19/12 | [PR #9](https://github.com/remioravec/ALexandre-Zuili/pull/9) · voir D3 |

---

## Décembre 2026

| # | Tâche | Statut | Preuve / ce qui manque |
|---|---|---|---|
| D1 | Banderole de fin d'année : −10 % avant le 25/12, père Noël au volant | **retiré** 19/12 | [PR #7](https://github.com/remioravec/ALexandre-Zuili/pull/7) a posé le bandeau ; la remise a été retirée le 19/12, puis **le bandeau entier sur demande de Rémi**. Le balisage, les règles CSS et le bloc JS ont été supprimés, pas seulement masqués. |
| D2 | Vidéos Instagram de Guillaume Léger, en lecture au clic | **terminé** 17/11 | [PR #8](https://github.com/remioravec/ALexandre-Zuili/pull/8) |
| D3 | La page légale en ligne (elle servait l'accueil) | **terminé** 19/12 | [/mentions-legales/](https://drs-experience.com/mentions-legales/) — en `noindex` tant que D7 n'est pas réglé |
| D4 | Expérience BMW : tarifs, page, choix du véhicule au configurateur | **terminé** 19/12 | [/experience-bmw/](https://drs-experience.com/experience-bmw/) · [configurateur](https://drs-experience.com/#simulateur) |
| D5 | Hébergement, domaine, DNS, transfert Vercel | **terminé** 19/12 | [HEBERGEMENT.md](./HEBERGEMENT.md) |
| D6 | Reporting 2025 vs 2026 | **terminé** 19/12 | Sans objet en l'état : rien n'est mesuré (voir D11). Baseline de lancement produite à la place. |
| D7 | Les dix champs d'identité de la page légale | **en attente — Alexandre** | Le reste est prêt : tout se remplit dans `content/editeur.json`, la page s'ouvre seule à l'indexation une fois complète. Les droits RGPD s'exercent déjà par téléphone. |
| D8 | Les photos Spyk Photo sur la page BMW | **terminé** 19/12 | L'archive livrée contient **trois** photos de la voiture, pas cinq : les deux autres fichiers sont les encarts publicitaires du photographe. La page de restrictions de Spyk Photo réserve l'illustration d'un site professionnel aux détenteurs d'un **certificat de cession** ; **Rémi a confirmé le 19/12 que l'accord est détenu**, et la publication a été faite sur cette base. Le filigrane « SPYK PHOTO » est **conservé** et le crédit porté sous la galerie. En ligne : [image d'en-tête + galerie](https://drs-experience.com/experience-bmw/) et la carte M3 de l'accueil. |
| D9 | La désignation exacte du véhicule BMW | **terminé** 19/12 | Tranché **sur la voiture**, pas sur le nom du dossier : la photo `IMG_3299` montre l'**écusson M3** sur le coffre, à côté du logo BMW, et **quatre sorties d'échappement**. C'est une **BMW M3**. Le dossier du photographe, « BMW 3-4 F30 Noir », se trompe. Le site écrit « BMW M3 » et **jamais « F80 »** : la génération est déduite, pas lue. `MODELE_BMW` dans `src/lib/circuits.ts`. **Complété le 25/12** : les affiches de Guillaume Léger du 08/12 écrivent « BMW M3 F80 », le site reprend ce nom. |
| D10 | Brancher la BMW sur le tunnel de réservation | **terminé** 25/12 | Grille reçue (affiches du 08/12/2026). Une seule source de prix : `content/catalogue.json`, puis `npm run pages`. La voiture est écrite dans le titre Notion, la formule, l'agenda et les mails. |
| D11 | Search Console | **en attente — titulaire du compte OVH** | Propriété créée, non validée. La validation automatique est refusée à notre connexion Google. Il faut un TXT dans la zone OVH, voir [HEBERGEMENT.md](./HEBERGEMENT.md). GA4 n'est plus bloquant, voir D18. |
| D12 | Vidéo Ferrari 296 | **clos** 01/01 | Gardée : Rémi a fourni lui-même le lien des trois vidéos. Elle illustre le moniteur. |
| D13 | Site centré sur la réservation, deux voitures, tous les circuits | **terminé** 25/12 | Accueil = voiture, circuit, distance, date. Pages `/tarifs/`, `/circuits/` et une page par circuit, dates lues dans Notion. Le détail GT3 est passé sur `/location-porsche-gt3/`. |
| D14 | Le Mans : plus de publicité de stage | **terminé** 25/12 | `/stage-de-pilotage/le-mans/` retirée et redirigée. Le Bugatti reste proposé **en location** seulement, sans page dédiée : à valider par Guillaume. |
| D15 | Prix affichés | **contourné** | Le site affiche le prix à payer des affiches du 08/12, seule grille écrite reçue. Si Guillaume revient au prix barré : une ligne dans `content/catalogue.json`. |
| D16 | Montant de la caution | **contourné** | Le site dit qu'une caution est demandée et que son montant est donné avant de confirmer. À compléter si Guillaume donne un montant. |
| D17 | Dates aux Écuyers et à La Ferté-Gaucher | **contourné** | Les deux pages proposent d'appeler. Cocher la case « DRS Expérience » sur une date Notion suffit à l'afficher. |
| D18 | Mesurer les visites sans attendre GA4 | **terminé** 01/01 | Vercel Web Analytics, gratuit, sans cookie, après accord. Les demandes envoyées sont comptées. |
| D19 | Prouver la réservation M3 sans écrire au client | **terminé** 01/01 | `npm run essai` : M3 et GT3 de bout en bout, avec doublures locales de Notion et du serveur d'e-mail. Seul le passage dans la vraie base Notion n'est pas couvert. |
| D20 | `robots.txt`, mentions légales, dépendances | **terminé** 01/01 | [PR #16](https://github.com/remioravec/ALexandre-Zuili/pull/16). Plus de faille critique connue. |
| D21 | Jeton Notion exposé à régénérer | **en attente — propriétaire de l'espace Notion** | Voir [HEBERGEMENT.md](./HEBERGEMENT.md). |
| D22 | Signaler les pages aux moteurs | **terminé** 01/01 | IndexNow (Bing et autres) : `npm run indexnow`. Google reste lié à D11. |
| D23 | Projet Vercel en double | **neutralisé** 01/01 | `a-lexandre-zuili` ne construit plus. Suppression au choix de Rémi. |

---

## Ce que les photos du 19/12 ont établi

L'archive Spyk Photo documente des faits, tous lisibles sur les clichés :

- la BMW roule **à Clastres**, le **5 décembre 2026**, sur un roulage
  **JourneeCircuit.fr** ;
- elle porte **déjà la livrée « DRS-Expérience · Perfectionnement au Pilotage »**
  sur les portières, et **« GL Coaching Racing »** en bandeau de pare-brise.
  Ce n'est pas une voiture de location anonyme : c'est la voiture de la marque ;
- c'est une **berline noire quatre portes**, aileron arrière, lame avant, jantes
  foncées, filets bleus — et, sur le coffre, l'**écusson M3** avec quatre sorties
  d'échappement, ce qui tranche la désignation (D9).

Trois des cinq fichiers sont des photos : `IMG_3615` (trois quarts avant,
image d'en-tête), `IMG_3036` (filé de profil) et `IMG_3299` (arrière en appui).
Les deux autres sont les encarts du photographe.

## Relevé du 18/12, soldé

- Quinze liens internes vers des pages absentes : **corrigé** le 25/12, les
  pages existent ou redirigent.
- Toute adresse inconnue répondait 200 : **corrigé** le 25/12, vraie page 404.
- Projet Vercel en double : **neutralisé** le 01/01 (D23).
- Confirmations envoyées depuis l'adresse du consultant : **ouvert**, demande une
  adresse `@drs-experience.com` chez OVH.
