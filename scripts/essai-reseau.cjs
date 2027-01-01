/* Chargé par essai-reservation.mjs dans le serveur Next : détourne Notion vers
   la fausse base locale et REFUSE toute autre sortie réseau. */
const http = require('node:http');
const https = require('node:https');
const port = Number(process.env.ESSAI_PORT_NOTION);
const local = (h) => /^(localhost|127\.0\.0\.1|::1)$/.test(h || '');
https.request = function (o, cb) {
  const hote = o.hostname || o.host;
  if (hote !== 'api.notion.com') throw new Error(`essai : sortie interdite vers ${hote}`);
  return http.request({ method: o.method, headers: o.headers, path: o.path, hostname: '127.0.0.1', port }, cb);
};
const vrai = globalThis.fetch;
globalThis.fetch = (u, i) => {
  const h = new URL(typeof u === 'string' ? u : u.url || u).hostname;
  if (!local(h)) throw new Error(`essai : sortie interdite vers ${h}`);
  return vrai(u, i);
};
