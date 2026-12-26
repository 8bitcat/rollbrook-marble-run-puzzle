// Före- och efterbilder till omritningen: node tools/omritning.mjs fore|efter [lang] [bredd höjd dpr] [filter]
// Scenerna delas på sju sidor som körs samtidigt. Bilderna hamnar i tools/out/omritning/<scen>-<fore|efter>.png.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const [vad = 'efter', lang = 'sv', W = 390, H = 844, DPR = 3, filter = '', UT = 'tools/out/omritning'] = process.argv.slice(2);
fs.mkdirSync(UT, { recursive: true });
const PORT = 9100 + Math.floor(Math.random() * 700), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = new Set();
const S0 = (n, x = {}) => ({ kvarn: true, klara: n, ...x });
const spel = (nr, x = {}) => ({ spel: nr, klara: nr, ...x });
const ruta = (namn, data = {}, x = {}) => ({ kvarn: true, klara: 22, ruta: namn, data, ...x });
const SCENER = {
  'kvarn-ny': S0(0), 'kvarn-pagar': S0(22), 'kvarn-topp': S0(110), 'kvarn-klar': S0(135, { js: "window.__S.kop={...(window.__S.kop||{}),guld:1}" }),
  'bana-02': spel(1), 'bana-07-byggd': spel(6, { los: 1 }), 'bana-13-kor': spel(12, { los: 1, kor: 1500 }), 'bana-20-byggd': spel(19, { los: 1 }),
  'bana-26-kor': spel(25, { los: 1, kor: 1800 }), 'bana-38-byggd': spel(37, { los: 1 }), 'bana-42-kor': spel(41, { los: 1, kor: 2200 }), 'bana-46-byggd': spel(45, { los: 1 }),
  'bana-55-kor': spel(54, { los: 1, kor: 2500 }), 'bana-62-byggd': spel(61, { los: 1 }), 'bana-77-byggd': spel(76, { los: 1 }), 'bana-88-kor': spel(87, { los: 1, kor: 2500 }),
  'bana-93-byggd': spel(92, { los: 1 }), 'bana-108-kor': spel(107, { los: 1, kor: 2200 }), 'bana-125-byggd': spel(124, { los: 1 }), 'bana-miss': spel(9, { kor: 9000 }), 'dagens-bana': { dagens: 1, klara: 22, los: 1 }, 'verkstad': { kvarn: true, verkstad: 1, klara: 90 },
  'ruta-banval': ruta('banval', { v: 1 }), 'ruta-banval-last': ruta('banval', { v: 3 }), 'ruta-banval-topp': { kvarn: true, klara: 110, ruta: 'banval', data: { v: 7 } }, 'ruta-nydel': ruta('nydel', { typ: 'tratt' }), 'ruta-delinfo': ruta('delinfo', { typ: 'hiss' }), 'ruta-mal': ruta('mal', { par: 4, mastare: 1 }),
  'ruta-vinst': { spel: 12, klara: 12, los: 1, ruta: 'vinst', data: { stjarnor: 3, nr: 12, nasta: 13, par: 3, res: { delar: 3 }, rekord: 1 } }, 'ruta-paus': { spel: 12, klara: 12, ruta: 'paus' }, 'ruta-gava': ruta('gava'), 'ruta-butik': ruta('butik'), 'ruta-samling': ruta('samling', {}, { js: "for(const k of ['virvel','kattoga','prick','stjarna','rand','bubbla','regnbage','mane'])window.__S.skal[k]=1" }), 'ruta-samling-2': ruta('samling', { sy: 400 }, { js: "for(const k of ['kvarn','guld','koppar','jade','solsten','komet','man1','man2','man6','man10','man12'])window.__S.skal[k]=1" }),
  'ruta-vanner': ruta('vanner'), 'ruta-kod': ruta('kod', { s: '123' }), 'ruta-dagens': ruta('dagens'), 'ruta-topp': ruta('topp'), 'ruta-install': ruta('install'), 'ruta-sprak': ruta('sprak'), 'ruta-fler': ruta('fler'),
  'ruta-lada': ruta('erbjudande', { k: 'lada' }), 'ruta-hela': ruta('erbjudande', { k: 'hela' }), 'ruta-guld': ruta('erbjudande', { k: 'guld' }), 'ruta-bramhjalp': ruta('bramhjalp'), 'ruta-notis': ruta('notis'), 'ruta-beloning': ruta('beloning', { ikon: 'trofe', text: 'Hjulhuset går igen! Vattenhjulet snurrar fortare.' }),
  'guide-1': { guide: 1 },
};
const kvar = Object.entries(SCENER).filter(([n]) => !filter || new RegExp(filter).test(n));
const svar = '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Brass Owl","rang":12,"streak":4,"idag":{"stjarnor":3,"tips":600,"ledtradar":5},"inne":true},{"kod":"444555","namn":"Inky Fox","rang":3,"streak":0,"idag":null,"inne":false}],"topp":[{"plats":1,"namn":"Brass Owl","lager":3,"poang":760,"jag":false},{"plats":2,"namn":"Happy Beaver 12","lager":3,"poang":680,"jag":true}],"min":{"plats":2,"lager":3,"poang":680},"antal":2}';
async function arbetare() {
  for (;;) {
    const nasta = kvar.shift(); if (!nasta) return;
    const [namn, s] = nasta;
    const ctx = await br.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +DPR }), pg = await ctx.newPage();
    pg.on('pageerror', (e) => fel.add(`${namn}: ${e.message}`));
    pg.on('console', (m) => { if (m.type() === 'warning' && /ARK|rita/.test(m.text())) fel.add(`${namn}: ${m.text()}`); });
    await pg.route('**/*.8bitcat.io/**', (r) => (r.request().url().includes('rollbrook') ? r.fulfill({ status: 200, contentType: 'application/json', body: svar }) : r.fulfill({ status: 204, body: '' })));
    await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
    await pg.waitForFunction(() => window.__visa && window.__V?.W > 0 && window.__zon, null, { timeout: 15000 });
    await pg.waitForTimeout(300);
    await pg.evaluate(async (s) => {
      const st = () => { for (let i = 0; i < 6 && window.__R.namn; i++) window.__stang(); }, S = window.__S;
      if (s.guide) return;
      S.guide.klar = true; S.sett.vandn = 0; for (let i = 0; i < (s.klara || 0); i++) S.stjarnor[i] = i % 5 === 4 ? 2 : 3;
      for (const k of ['tratt', 'studs', 'vaxel', 'sluss', 'magnet', 'tunnel', 'hiss', 'deltunnel', 'kugg']) S.sett[k] = 1;
      if (s.js) (0, eval)(s.js);
      st();
      if (s.kvarn) { window.__kvarn(); await new Promise((r) => setTimeout(r, 700)); }
      if (s.spel != null) window.__spela(s.spel);
      if (s.dagens) window.__dagens();
      if (s.verkstad) (await import('./js/rutor.js')) && window.__zon('verkstad')?.gor?.();
      st(); setTimeout(st, 60);
      await new Promise((r) => setTimeout(r, 500)); st();
      if (s.los) { const m = await import('./js/spel.js'), D = await import('./js/data.js'); for (const [t, x, y] of m.SP.bana.losning) m.lagg(D.TECKEN_TYP[t], x, y, t); }
      if (s.kor) { const m = await import('./js/spel.js'); m.kor(); }
      if (s.ruta) window.__visa(s.ruta, s.data || {});
    }, s);
    await pg.waitForTimeout(s.kor || (s.ruta ? 1500 : 700));
    await pg.screenshot({ path: `${UT}/${namn}-${vad}.png` });
    await ctx.close();
  }
}
await Promise.all([1, 2, 3, 4, 5, 6, 7].map(arbetare));
console.log(fel.size ? 'FEL:\n' + [...fel].join('\n') : 'inga fel');
await br.close(); srv.close();
