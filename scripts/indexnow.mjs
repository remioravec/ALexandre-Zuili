/**
 * Signale les adresses du sitemap aux moteurs IndexNow (Bing, Yandex, Seznam…).
 * À lancer APRÈS un déploiement qui change des pages : `npm run indexnow`.
 * Google n'utilise pas IndexNow. La clé est publique par construction : elle
 * doit être lisible sur le site, dans public/<clé>.txt.
 */
const SITE = 'https://drs-experience.com';
const cle = '62d8916d97ccf3ec1735f9179288c7b6';
const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('sitemap vide ou illisible');
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: cle, keyLocation: `${SITE}/${cle}.txt`, urlList }),
});
console.log(`${urlList.length} adresses envoyées : HTTP ${r.status} ${await r.text()}`);
process.exit(r.ok ? 0 : 1);
