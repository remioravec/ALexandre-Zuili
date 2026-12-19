# Hébergement, domaine et DNS — état au 19/12/2026

Relevé fait depuis la session de production, par interrogation directe des DNS
publics (DNS-over-HTTPS), de l'API Vercel et des en-têtes du domaine. Aucune
valeur n'est recopiée d'un souvenir : tout ce qui suit a été observé ce jour.

## En une ligne

Le domaine est **enregistré et géré chez OVH**, le site est **servi par
Vercel**, et le **courrier reste chez OVH**. Rien n'est à transférer : la
bascule vers Vercel est déjà faite côté web, et transférer le domaine
lui-même déplacerait aussi la messagerie.

## Le domaine

| | |
|---|---|
| Domaine | `drs-experience.com` |
| Serveurs de noms | `ns111.ovh.net`, `dns111.ovh.net` → **OVH** |
| Enregistrement A (apex) | `216.198.79.1` → Vercel |
| `www` | CNAME `007ffbb8fd5a60a9.vercel-dns-017.com.` → Vercel, redirigé en **308** vers l'apex |
| MX | `mx1`, `mx2`, `mx3.mail.ovh.net` → **messagerie OVH** |
| SPF | `v=spf1 include:mx.ovh.com -all` |
| CAA | aucun |
| Vérification Google | **aucune** (ni TXT, ni balise dans le HTML) |

Le domaine **n'est pas détenu par le compte Vercel** : l'API répond `403 — You
don't have access to "drs-experience.com"`. Il y est attaché comme domaine
externe, vérifié par les DNS. Le registrar est donc OVH, et c'est là qu'il faut
aller pour toute opération sur le domaine lui-même.

## L'hébergement

| | |
|---|---|
| Plateforme | Vercel, équipe `oravec-s-projects` |
| Projet qui sert le domaine | **`apex-drive`** |
| Branche de production | `claude/vercel-setup-branding-hu3aks` |
| Domaines attachés | `drs-experience.com` et `www.drs-experience.com`, **tous deux vérifiés** |
| Cache HTML | `public, max-age=0, must-revalidate` — un déploiement est visible sans vidage de cache |
| Cache des assets | `public, max-age=31536000, immutable`, avec empreinte `?v=` à chaque build |

**Un projet en double.** `a-lexandre-zuili` construit le même dépôt à chaque
push mais ne sert **aucun domaine**. Il double le temps et le coût de chaque
construction, et brouille la lecture des états de CI. Il peut être supprimé —
le domaine est sur `apex-drive`.

## Le transfert vers Vercel : pourquoi je ne l'ai pas fait

Ce qui pouvait être transféré l'est déjà : **le web passe par Vercel**, apex et
`www`, en HTTPS, avec les certificats émis.

Ce qui reste chez OVH, c'est l'**enregistrement du domaine** et la
**messagerie**. Les transférer à Vercel supposerait :

1. récupérer le code d'authentification auprès d'OVH ;
2. déplacer la zone DNS, donc **recréer les MX OVH à l'identique** ;
3. accepter que toute erreur sur les MX coupe la réception du courrier du
   domaine.

Le gain est nul — le site est déjà servi par Vercel — et le risque porte sur la
messagerie. **Recommandation : ne pas transférer.** Si le transfert est voulu
malgré tout, il demande l'accès OVH et doit être fait hors période de
réservation, MX recopiés d'abord.

## Le chemin d'une demande de réservation

```
formulaire du site  →  /api/reservation  →  Notion (base « Réservations site »)
                                         →  e-mail SMTP Gmail
```

| | |
|---|---|
| Expéditeur | `administration@remi-oravec.fr` (compte Gmail, mot de passe d'application) |
| Destinataires internes | Guillaume, Rémi, et `alexandre@451-f.com` |
| Base Notion | « Réservations site » |
| Anti-abus | Upstash **non configuré** : la limitation de débit est locale à chaque instance |

Deux remarques :

- l'envoi ne passe **pas** par le domaine `drs-experience.com`, donc le SPF OVH
  du domaine n'entre pas en jeu et il n'y a pas de conflit de délivrabilité ;
- en revanche Gmail réécrit l'expéditeur avec le compte authentifié : **les
  clients d'Alexandre reçoivent leurs confirmations depuis l'adresse du
  consultant**. À changer le jour où une adresse `@drs-experience.com` sera
  utilisée (la messagerie OVH existe déjà pour ça).

## Le jeton Notion

La variable `NOTION_TOKEN` porte, dans Vercel, le commentaire écrit à sa
création : *« à regénérer, il a transité par une conversation »*. Sa date de
modification est **identique à sa date de création** (18/09/2026) : il n'a
jamais été changé. Il est toujours exposé.

La régénération se fait sur `notion.so/my-integrations` par un **propriétaire**
de l'espace de travail, puis la nouvelle valeur est collée dans Vercel. Ce
n'est pas faisable depuis cette session.

## Ce qui n'est pas mesuré

- `GA4_ID` est **vide dans le fichier servi en production** : aucun tag Google
  n'est chargé, aucune visite n'est comptée depuis l'ouverture du site.
- Aucune balise `google-site-verification` dans le HTML, aucun TXT de
  vérification dans la zone : **Search Console n'est très probablement pas
  vérifié** pour ce domaine.

Conséquence directe sur le reporting : il n'existe ni base 2025, ni mesure
2026. Voir `REPORTING-2026.md`.
