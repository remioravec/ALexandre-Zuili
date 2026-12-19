# Roadmap DRS Experience — novembre et décembre 2026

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
| Dernière mise à jour | 19/12/2026 (droits photo) |
| Production | `claude/vercel-setup-branding-hu3aks` → Vercel (projet `apex-drive`) |
| Novembre | **6 / 6 terminées** |
| Décembre | **6 / 12 terminées**, 6 en attente d'un tiers |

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
| D1 | Banderole de fin d'année : −10 % avant le 25/12, père Noël au volant | **terminé** 17/11 | [PR #7](https://github.com/remioravec/ALexandre-Zuili/pull/7) · active au 19/12, s'éteint seule le 25/12 |
| D2 | Vidéos Instagram de Guillaume Léger, en lecture au clic | **terminé** 17/11 | [PR #8](https://github.com/remioravec/ALexandre-Zuili/pull/8) |
| D3 | La page légale en ligne (elle servait l'accueil) | **terminé** 19/12 | [/mentions-legales/](https://drs-experience.com/mentions-legales/) — en `noindex` tant que D7 n'est pas réglé |
| D4 | Expérience BMW : tarifs, page, choix du véhicule au configurateur | **terminé** 19/12 | [/experience-bmw/](https://drs-experience.com/experience-bmw/) · [configurateur](https://drs-experience.com/#simulateur) |
| D5 | Hébergement, domaine, DNS, transfert Vercel | **terminé** 19/12 | [HEBERGEMENT.md](./HEBERGEMENT.md) |
| D6 | Reporting 2025 vs 2026 | **terminé** 19/12 | Sans objet en l'état : rien n'est mesuré (voir D11). Baseline de lancement produite à la place. |
| D7 | Les dix champs d'identité de la page légale | **en attente — Alexandre** | Dénomination, forme juridique, capital, siège, RCS/SIREN, TVA, directeur de la publication, e-mail de contact, durée de conservation, médiateur. Dès qu'ils arrivent : les écrire dans `content/pages.mjs`, retirer `noindex: true`, ajouter l'URL au sitemap. |
| D8 | Les cinq photos Spyk Photo dans la galerie BMW | **bloqué — droits** | Les fichiers sont arrivés le 19/12 (archive Spyk Photo, Clastres 05/12/2026). **Ils ne peuvent pas être publiés en l'état.** La page de restrictions du photographe, jointe à l'archive et relue sur son site, range « Illustrations de site internet, médias sociaux ou autres supports numériques **à titre professionnel** » parmi les usages commerciaux **non autorisés**, et conclut : « Pour toute exploitation commerciale, vous devez acquérir un certificat de cession de droits auprès du photographe. » Il faut donc ce certificat (périmètre, durée, territoire) avant toute mise en ligne — ou d'autres photos. Le code, lui, est prêt : `heroBmw()` et `galerieBmw()`. |
| D9 | La désignation exacte du véhicule BMW | **en attente — Guillaume** | Les photos du 19/12 ne tranchent pas. Le photographe nomme son dossier « BMW 3-4 **F30** Noir », mais la voiture est une berline quatre portes à pare-chocs et ailes de type M, avec un écusson d'aile : elle pourrait aussi être une **M3 (F80)**. Preuve contradictoire, donc le site écrit toujours « BMW » et rien de plus. Un seul endroit à changer : `MODELE_BMW` dans `src/lib/circuits.ts`. |
| D10 | Brancher la BMW sur le tunnel de réservation | **en attente — Guillaume** | Il manque la **grille distance / prix** de la BMW. Le moteur valide `km` contre la grille du palier et refuse tout autre chiffre : sans cette grille, une demande BMW partirait au tarif de la GT3. En attendant, le bouton appelle. |
| D11 | Installer GA4 et vérifier Search Console | **en attente — comptes** | `GA4_ID` est **vide en production** : aucun tag n'est chargé, aucune audience n'est mesurée depuis l'ouverture du site. Aucune balise `google-site-verification`, aucun TXT de vérification dans les DNS. Il faut un identifiant de flux GA4 et un accès Search Console. |
| D12 | Vidéo Ferrari 296 : garder ou remplacer | **en attente — arbitrage Rémi** | La deuxième des trois vidéos Instagram montre une Ferrari 296, pas la Porsche. Elle met en valeur le moniteur, pas la voiture louée. |

---

## Ce que les photos du 19/12 ont établi

L'archive Spyk Photo ne peut pas être publiée (voir D8), mais elle documente
des faits utiles, tous lisibles sur les clichés ou dans le nom du dossier :

- la BMW roule **à Clastres**, le **5 décembre 2026**, sur un roulage
  **JourneeCircuit.fr** ;
- elle porte **déjà la livrée « DRS-Expérience · Perfectionnement au Pilotage »**
  sur les portières, et **« GL Coaching Racing »** en bandeau de pare-brise.
  Ce n'est pas une voiture de location anonyme : c'est la voiture de la marque ;
- c'est une **berline noire quatre portes**, aileron arrière, lame avant, jantes
  foncées, filets bleus.

Deux conséquences : la désignation exacte reste ouverte (D9), et le jour où des
photos publiables existeront, la page a déjà son emplacement d'image d'en-tête
et sa galerie.

## Ce qui n'est pas dans la roadmap mais devrait l'être

Relevé le 18/12/2026, non traité faute d'arbitrage :

- **Quinze liens internes mènent à des URL qui n'existent pas.** `/circuits/`,
  les six `/circuits/<circuit>/`, les cinq `/formules/<formule>/`,
  `/reservation/` et `/location-voiture-circuit/` sont servis par la
  réécriture attrape-tout : le visiteur qui clique « Voir tous les circuits »
  revient sur l'accueil, avec `/circuits/` dans la barre d'adresse. Le
  `robots.txt` interdit déjà `/formules/`, `/circuits/` et `/reservation/`,
  donc l'index de Google est préservé — c'est un défaut d'usage, pas de
  référencement. Deux issues : créer ces pages, ou faire pointer les liens
  vers les ancres existantes (`/#circuits`, `/#formules`, `/#reserver`).
- **Toute URL inconnue répond 200 avec l'accueil**, y compris une faute de
  frappe. Corollaire du point précédent.
- **Le projet Vercel `a-lexandre-zuili` double chaque construction** sans
  servir aucun domaine. Le domaine est sur `apex-drive`. Le supprimer
  économiserait la moitié des constructions.
- **Les clients reçoivent leurs confirmations de `administration@remi-oravec.fr`**
  (Gmail réécrit l'expéditeur avec le compte authentifié). L'adresse du
  consultant est donc visible par les clients d'Alexandre.
