/**
 * Essai complet d'une réservation : `npm run build && npm run essai`.
 *
 * Le vrai site et la vraie route tournent ; seules les deux sorties sont
 * remplacées par des doublures locales (base Notion, serveur d'e-mail). Aucun
 * message ne part, rien n'est écrit dans Notion. Un navigateur fait la
 * demande M3, puis les refus attendus sont vérifiés par appel direct.
 */
import http from 'node:http';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const P = { site: 3190, notion: 3191, smtp: 3192 };
const B = `http://localhost:${P.site}`;
const cat = JSON.parse(readFileSync(new URL('../content/catalogue.json', import.meta.url)));
const prix = (v, palier, km) => cat.voitures[v].paliers[palier].find((x) => x.km === km)[cat.tarifEnVigueur];
let echecs = 0;
const ok = (c, m) => { console.log(`${c ? 'ok ' : 'KO '} ${m}`); if (!c) echecs++; };

/* ── fausse base Notion ── */
const jour = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const trackday = (id, circuit, date, ouverte) => ({
  object: 'page', id, url: `https://notion.invalid/${id}`,
  properties: {
    Date: { type: 'date', date: { start: date } },
    Circuit: { type: 'select', select: { name: circuit } },
    'DRS Expérience': { type: 'checkbox', checkbox: ouverte },
  },
});
const trackdays = [
  trackday('td-clastres', 'Clastres', jour(40), true),
  trackday('td-spa', 'Spa-Francorchamps', jour(50), true),
  trackday('td-fermee', 'Clastres', jour(60), false),
];
const creees = [];
const notion = http.createServer((q, r) => {
  let corps = '';
  q.on('data', (c) => (corps += c)).on('end', () => {
    const b = corps ? JSON.parse(corps) : {};
    const rend = (o, s = 200) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
    const liste = (results) => rend({ object: 'list', results, has_more: false, next_cursor: null });
    if (q.url === '/v1/databases/base-trackdays/query') return liste(trackdays);
    if (q.url === '/v1/databases/base-reservations/query') {
      return liste(creees.filter((p) => p.properties['Idempotency-Key'].rich_text[0].text.content === b.filter.rich_text.equals));
    }
    if (q.url === '/v1/pages' && q.method === 'POST') {
      const id = randomUUID();
      const p = { object: 'page', id, url: `https://notion.invalid/${id}`, properties: b.properties };
      creees.push(p);
      return rend(p);
    }
    const t = trackdays.find((x) => q.url === `/v1/pages/${x.id}`);
    return t ? rend(t) : rend({ object: 'error', status: 404, code: 'object_not_found', message: q.url }, 404);
  });
});

/* ── faux serveur d'e-mail ── */
const courriers = [];
const smtp = net.createServer((s) => {
  let data = false, tampon = '', msg = { a: [], texte: '' };
  s.write('220 essai\r\n');
  s.on('error', () => {});
  s.on('data', (d) => {
    tampon += d;
    for (let i; (i = tampon.indexOf('\r\n')) >= 0; ) {
      const l = tampon.slice(0, i);
      tampon = tampon.slice(i + 2);
      if (data) {
        if (l === '.') { data = false; courriers.push(msg); msg = { a: [], texte: '' }; s.write('250 ok\r\n'); }
        else msg.texte += `${l}\n`;
      } else if (/^EHLO/i.test(l)) s.write('250-essai\r\n250 AUTH PLAIN\r\n');
      else if (/^AUTH/i.test(l)) s.write('235 ok\r\n');
      else if (/^RCPT TO:<(.+?)>/i.test(l)) { msg.a.push(l.match(/<(.+?)>/)[1]); s.write('250 ok\r\n'); }
      else if (/^DATA/i.test(l)) { data = true; s.write('354 go\r\n'); }
      else if (/^QUIT/i.test(l)) s.end('221 bye\r\n');
      else s.write('250 ok\r\n');
    }
  });
});
const sujet = (m) => (m.texte.match(/^Subject: (.*(?:\n[ \t].*)*)/m)?.[1] ?? '')
  .replace(/\?=\s+=\?/g, '?==?')
  .replace(/=\?UTF-8\?Q\?(.*?)\?=/gi, (_, t) => Buffer.from(t.replace(/_/g, ' ').replace(/=([0-9A-F]{2})/g, (__, h) => String.fromCharCode(parseInt(h, 16))), 'latin1').toString())
  .replace(/=\?UTF-8\?B\?(.*?)\?=/gi, (_, t) => Buffer.from(t, 'base64').toString());

await Promise.all([new Promise((f) => notion.listen(P.notion, f)), new Promise((f) => smtp.listen(P.smtp, f))]);
const site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(P.site)], {
  env: {
    PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: 'production',
    NODE_OPTIONS: `--require ${new URL('./essai-reseau.cjs', import.meta.url).pathname}`,
    ESSAI_PORT_NOTION: String(P.notion),
    NOTION_TOKEN: 'essai', NOTION_DB_TRACKDAYS: 'base-trackdays', NOTION_DB_RESERVATIONS: 'base-reservations',
    SMTP_HOST: '127.0.0.1', SMTP_PORT: String(P.smtp), SMTP_USER: 'site@example.com', SMTP_PASS: 'essai',
    MAIL_INTERNAL: 'equipe@example.com', ALLOWED_ORIGIN: B, RESEND_API_KEY: '',
  },
  stdio: ['ignore', 'inherit', 'inherit'],
});
let nav;
try {
  for (let i = 0; i < 60; i++) {
    if (await fetch(B).then((r) => r.ok, () => false)) break;
    await new Promise((f) => setTimeout(f, 500));
  }

  /* ── 1. au navigateur : la M3 à Clastres, 30 km ── */
  nav = await chromium.launch();
  const page = await (await nav.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  const mesures = [];
  page.on('request', (q) => { if (q.url().includes('_vercel/insights')) mesures.push(q.url()); });
  await page.route('**/*', (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
  await page.goto(B, { waitUntil: 'load' });
  ok(await page.isVisible('#cookie'), 'bandeau de mesure affiché à la première visite');
  ok(mesures.length === 0, 'aucune mesure avant accord');
  await page.click('#ckNo');
  await page.reload({ waitUntil: 'load' });
  ok(!(await page.isVisible('#cookie')) && mesures.length === 0, 'refus retenu, toujours aucune mesure');

  await page.check('input[name=rapv][value=bmw]', { force: true });
  await page.selectOption('#rapC', 'clastres');
  await page.check('input[name=rapf][value="30"]', { force: true });
  await page.click('#rapCta');
  await page.waitForSelector('.rv-pane.on');
  for (let i = 0; i < 3; i++) {
    const trouve = await page.evaluate(() => {
      const j = [...document.querySelectorAll('#rv button')].find((x) => /^\d+$/.test(x.textContent.trim()) && !x.disabled && !x.classList.contains('off'));
      if (j) j.click();
      return !!j;
    });
    if (trouve) break;
    await page.click('#calNext');
  }
  await page.click('#rvNext');
  for (const [c, v] of [['#rvPre', 'Essai'], ['#rvNom', 'Automatique'], ['#rvMail', 'pilote@example.com'], ['#rvTel', '0600000000']]) await page.fill(c, v);
  await page.click('#rvNext');
  await page.waitForTimeout(3100); // délai anti-robot du serveur
  await page.click('#rvNext');
  await page.waitForSelector('#rvDone', { state: 'visible', timeout: 8000 }).catch(() => {});
  ok(await page.isVisible('#rvDone'), 'M3 : le visiteur voit la confirmation');

  const m3 = creees[0]?.properties;
  ok(creees.length === 1, 'M3 : une seule fiche écrite');
  ok(m3?.['Tarif TTC'].number === prix('bmw', 'A', 30), `M3 : tarif de la fiche = ${prix('bmw', 'A', 30)} €`);
  ok(m3?.Formule.select.name === 'BMW M3 30 km' && /BMW M3 — Clastres/.test(m3.Nom.title[0].text.content), 'M3 : voiture écrite dans la fiche');
  ok(courriers.every((c) => /DRS-[0-9A-F]{6}/.test(c.texte)) && !courriers.some((c) => /GT3-[0-9A-F]{6}/.test(c.texte)), 'M3 : référence neutre DRS-…');
  ok(courriers.length === 2, 'M3 : deux e-mails (client, équipe)');
  ok(courriers.some((c) => c.a.join() === 'pilote@example.com'), 'M3 : confirmation envoyée au client');
  const interne = courriers.find((c) => c.a.join() === 'equipe@example.com');
  ok(interne && /BMW M3/.test(sujet(interne)) && /Reply-To: .*pilote@example.com/i.test(interne.texte), "M3 : l'équipe lit la voiture dans l'objet et répond au client");

  /* ── 2. par appel direct : la GT3 et les refus ── */
  let n = 0;
  const poster = async (sur, cle = randomUUID(), origin = B) => {
    const r = await fetch(`${B}/api/reservation`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': cle, origin, 'x-forwarded-for': `10.0.0.${++n}` },
      body: JSON.stringify({
        trackdayId: 'td-clastres', voiture: 'gt3', km: 50, prenom: 'Essai', nom: 'Automatique', email: `p${n}@example.com`,
        telephone: '0600000000', experience: 'Quelques journées', flexibilite: 'Cette date uniquement',
        accompagnants: 'Je viens seul', hp: '', ouvertureMs: Date.now() - 9000, ...sur,
      }),
    });
    return { s: r.status, j: await r.json() };
  };
  const cle = randomUUID();
  const gt3 = await poster({}, cle);
  ok(gt3.s === 201 && gt3.j.tarif === prix('gt3', 'A', 50) && gt3.j.notifications.mail === 'ok', `GT3 : acceptée à ${prix('gt3', 'A', 50)} €`);
  const avant = creees.length;
  const rejeu = await poster({}, cle);
  ok(rejeu.s === 201 && rejeu.j.rejouee && creees.length === avant, 'double envoi : pas de seconde fiche');
  ok((await poster({ trackdayId: 'td-fermee' })).s === 409, 'date non ouverte : refusée');
  ok((await poster({ trackdayId: 'td-spa', voiture: 'bmw', km: 90 })).s === 422, 'M3 à Spa : refusée');
  ok((await poster({ hp: 'robot' })).s === 422, 'robot : refusé');
  ok((await poster({}, randomUUID(), 'https://ailleurs.example')).s === 403, 'autre site : refusé');
  ok(creees.length === avant, 'aucun refus n’a laissé de fiche');
} finally {
  await nav?.close();
  site.kill();
  notion.close(); notion.closeAllConnections();
  smtp.close();
}
console.log(echecs ? `\n${echecs} échec(s)` : '\nTout est bon.');
process.exit(echecs ? 1 : 0);
