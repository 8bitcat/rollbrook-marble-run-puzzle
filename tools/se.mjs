// Snabbprov: node tools/se.mjs [sv|en] [bredd höjd] [steg...]  → shots/se-*.png och felen i konsolen.
// Steg: kvarn, spel:<nr>, los (lägger lösningen), kor, vinst, ruta:<namn>, dagens, vanta:<ms>, guideav, guide:<steg>, klara:<n>, eval:<js>
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const [lang = 'sv', W = 390, H = 844, ...steg] = process.argv.slice(2);
const PORT = 9100 + Math.floor(Math.random() * 400);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/\/audio\//.test(m.location()?.url || '')) fel.push(m.type() + ' ' + m.text() + ' ' + (m.location()?.url || '')); });
pg.on('response', (r) => { if (r.status() >= 400 && !/\/audio\//.test(r.url())) fel.push('HTTP ' + r.status() + ' ' + r.url()); });
pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message + '\n' + e.stack));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 404, body: '' }));
await pg.route('**/rollbrook.8bitcat.io/**', (r) => /\/bana(\/|$)/.test(new URL(r.request().url()).pathname) ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Brass Owl","rang":12,"streak":4,"idag":{"stjarnor":3,"tips":600,"ledtradar":5},"inne":true},{"kod":"444555","namn":"Inky Fox","rang":3,"streak":0,"idag":null,"inne":false}],"topp":[{"plats":1,"namn":"Brass Owl","lager":3,"poang":760,"jag":false},{"plats":2,"namn":"Happy Beaver 12","lager":3,"poang":680,"jag":true}],"min":{"plats":2,"lager":3,"poang":680},"antal":2}' }));
if (process.env.SPAR) await pg.addInitScript((s) => { localStorage.setItem('rollbrook.spar', s); }, fs.readFileSync(process.env.SPAR, 'utf8'));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1200);
fs.mkdirSync('shots', { recursive: true });
let n = 0;
const shot = async (namn) => { await pg.screenshot({ path: `shots/se-${lang}-${String(++n).padStart(2, '0')}-${namn}.png` }); };
await shot('start');
for (const s of steg) {
  const i0 = s.indexOf(':'), k = i0 < 0 ? s : s.slice(0, i0), a = i0 < 0 ? undefined : s.slice(i0 + 1);
  if (k === 'kvarn') await pg.evaluate(() => { window.__stang(); window.__kvarn(); });
  else if (k === 'spel') await pg.evaluate((nr) => { window.__stang(); window.__spela(nr); window.__stang(); }, +a);
  else if (k === 'dagens') await pg.evaluate(() => { window.__stang(); window.__dagens(); });
  else if (k === 'ruta') { const [n, x] = a.split('='); await pg.evaluate(([r, x]) => window.__visa(r, r === 'banval' ? { v: 0 } : r === 'erbjudande' ? { k: x || 'lada' } : {}), [n, x]); }
  else if (k === 'stang') await pg.evaluate(() => window.__stang());
  else if (k === 'guideav') await pg.evaluate(() => { window.__S.guide.klar = true; });
  else if (k === 'guide') await pg.evaluate((n) => { window.__S.guide = { steg: n, klar: false }; }, +a);
  else if (k === 'klara') await pg.evaluate((n) => { for (let i = 0; i < n; i++) window.__S.stjarnor[i] = 3; }, +a);
  else if (k === 'eval') { const v = await pg.evaluate(a); if (v !== undefined) console.log('eval →', typeof v === 'string' ? v : JSON.stringify(v)); }
  else if (k === 'los') await pg.evaluate(async () => { const m = await import('./js/spel.js'); const b = m.SP.bana; const D = await import('./js/data.js'); for (const [t, x, y] of b.losning) m.lagg(D.TECKEN_TYP[t], x, y, t); });
  else if (k === 'kor') await pg.evaluate(async () => { const m = await import('./js/spel.js'); m.kor(); m.vaxlaFart(); m.vaxlaFart(); });
  else if (k === 'vanta') await pg.waitForTimeout(+a);
  else if (k === 'tap') { const [x, y] = a.split(',').map(Number); await pg.mouse.click(x, y); }
  await pg.waitForTimeout(400);
  await shot(s.replace(/[^\w=-]+/g, '-').slice(0, 32));
}
console.log(fel.length ? fel.join('\n') : 'inga fel');
await br.close(); srv.close();
