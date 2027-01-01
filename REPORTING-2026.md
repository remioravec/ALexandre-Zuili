# Reporting DRS Experience — baseline de lancement, décembre 2026

> **Mise à jour du 01/01/2027.** La mesure des visites est en place depuis ce
> jour (Vercel Web Analytics, après accord du visiteur) : le premier mois
> exploitable est janvier 2027. Search Console reste à valider chez OVH. Les
> positions Google ci-dessous datent du 19/12/2026 et n'ont pas été relevées à
> nouveau.

## Pourquoi ce n'est pas un « 2025 vs 2026 »

La comparaison demandée n'a pas d'objet, et il vaut mieux le dire que de
fabriquer des courbes :

| Fait | Vérification |
|---|---|
| La marque « DRS Expérience » a été déposée le **20/11/2026** | donnée transmise par Rémi |
| Le site ouvre pour la **saison 2027** | `/api/dates` ne sert que des dates 2027 |
| **Aucune mesure d'audience n'existe** | `GA4_ID` est **vide** dans le fichier servi en production : aucun tag Google n'est chargé, donc aucune visite n'a jamais été comptée |
| **Search Console n'est très probablement pas vérifié** | aucune balise `google-site-verification` dans le HTML, aucun TXT de vérification dans la zone DNS |

Il n'y a donc ni base 2025, **ni même mesure 2026**. Ce document est une
**baseline de lancement** : ce qui est observable aujourd'hui, mesuré
aujourd'hui, pour servir de point zéro.

## Ce qui est mesurable aujourd'hui : la position de départ

Relevé le **19/12/2026**, Google France, en français, par API SERP.

### Sur la marque elle-même — « drs experience »

**drs-experience.com n'apparaît pas dans les onze premiers résultats.**

Ce que Google affiche à la place :

| Rang | Résultat |
|---|---|
| 1 | Aperçu IA |
| 2 | Cairn.info — Design Research Society |
| 3 | Indeed — « DRS » transport et livraison |
| 4 | **drs-rh.com** — gestion RH et paie |
| 5 | HAL — Design Research Society |
| 6 | risc.cnrs.fr |
| 7 | Dedalus Global |
| 8-9 | SD Worx, YouTube — « expérience RH » |
| 10 | **drs-expertise.com** |
| 11 | **DRS School** |

L'Aperçu IA de Google est explicite : *« le sigle DRS n'a pas d'équivalent
unique »*, et il énumère cinq domaines — formation, RH, transport, recherche en
design, et un stage de pilotage **DRRS** (un autre acteur). **Le pilotage sur
circuit d'Alexandre n'y figure pas.**

### Sur une requête métier — « drs experience circuit »

**Absent du top 20.** Les vingt premières positions sont tenues par :
GTDrive, LRS Formula, Extrem Cars, Audi France, Driver One (dr1ver.fr),
Funbooker, driving-experience.fr, ainsi qu'un pack local (Porsche Experience
Center Le Mans, Circuit de Bresse, Driver Xperience).

## Ce que ça dit

1. **Le site est invisible sur son propre nom.** Ce n'est pas un défaut de
   qualité du site — c'est un nom très disputé : au moins quatre « DRS »
   français établis (RH, School, Expertise, transport), plus la Design
   Research Society et le sigle de Formule 1. Une marque déposée ne déplace
   pas un SERP ; une page, des citations et des liens, oui.
2. **La concurrence est structurée et ancienne** : des acteurs à « 20 ans
   d'expérience », « 13 supercars », présents sur agrégateurs (Funbooker,
   JDS) et sur le pack local.
3. **Rien n'est mesuré**, donc aucune décision ne peut s'appuyer sur des
   chiffres de trafic ou de conversion. C'est le premier point à corriger.

## Les trois actions qui viennent avant toute autre

| # | Action | Pourquoi d'abord |
|---|---|---|
| 1 | **Vérifier Search Console** et y déposer le sitemap | Sans elle, on ne sait pas ce qui est indexé, ni sur quoi le site est vu. C'est gratuit et immédiat. |
| 2 | **Installer GA4** (`GA4_ID` dans `site.js`, le code du bandeau de consentement est déjà écrit) | Sans mesure, le reporting de janvier sera le même document que celui-ci. |
| 3 | **Travailler la requête de marque** : fiche Google Business Profile, citations, mention du nom complet « DRS Experience » associé au pilotage sur circuit | Un visiteur qui a entendu parler d'Alexandre et tape son nom ne le trouve pas. C'est la fuite la plus coûteuse. |

## Ce que ce document ne dit pas

- **Aucun chiffre de trafic, de leads ou de conversion.** Il n'en existe pas.
  Les demandes de réservation partent par e-mail et dans Notion&nbsp;: leur
  comptage est possible côté Notion, mais n'a pas été fait ici.
- **Aucune position sur le reste des mots-clés métier.** Deux requêtes ont été
  relevées, les deux les plus structurantes. Un relevé complet appartient à un
  audit, pas à une baseline.
- **Aucune comparaison avec 2025**, pour la raison donnée en tête.

---

*Relevés du 19/12/2026. Sources : API SERP Google France (deux requêtes),
fichier `site.js` servi en production, zone DNS de `drs-experience.com`,
API Vercel.*
