// Skärmbilder och röktest med Playwright: node tools/prov.mjs [sv|en|de…] [bredd höjd dpr] [--ny]
// Byn (ny spelare med guide och spelare som kommit en bit), alla rutor, en dykning med uppgraderingsval, vakt och resultat.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const arg = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const lang = arg[0] || 'sv', W = +(arg[1] || 393), H = +(arg[2] || 852), DPR = +(arg[3] || 3);
const PORT = 8981 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
const pg = await ctx.newPage();
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/rollbrook.8bitcat.io/**', (r) => {
  const u = r.request().url();
  if (u.includes('/topp')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, vecka: '2026-12-14', antal: 23, min: { plats: 4, lager: 5, poang: 4210 }, topp: [{ plats: 1, namn: 'Brave Mole 12', lager: 9, poang: 8900 }, { plats: 2, namn: 'Sunny Root 77', lager: 7, poang: 7012 }, { plats: 3, namn: 'Tiny Acorn 31', lager: 6, poang: 6420 }, { plats: 4, namn: 'Lucky Digger 44', lager: 5, poang: 4210, jag: true }, { plats: 5, namn: 'Cozy Pebble 19', lager: 4, poang: 3900 }] }) });
  return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Mossy Beetle 21","rang":4,"streak":4,"idag":{"stjarnor":5,"tips":4100},"inne":true},{"kod":"444555","namn":"Quick Clover 63","rang":2,"streak":0,"idag":null,"inne":false}]}' });
});
const dir = 'shots';
const n = { i: 0 };
const shot = async (name, vant = 300) => { await pg.waitForTimeout(vant); await pg.screenshot({ path: `${dir}/${lang}-${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const tapZon = async (id) => {
  const p = await ev((id) => {
    const V = window.__V, r = document.getElementById('spel').getBoundingClientRect();
    const z = window.__zon?.(id); if (!z) return null;
    return [(z.x + z.w / 2) * r.width / V.W, (z.y + z.h / 2) * r.height / V.H];
  }, id);
  if (!p) { errs.push('saknar zon ' + id); return false; }
  await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(150); return true;
};
const ny = process.argv.includes('--ny');
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => !!window.__G, null, { timeout: 20000 });

// ---------- ny spelare: guiden ----------
await shot('byn-ny');
await tapZon('grav'); await shot('guide-forbered');
await tapZon('dyk_start'); await shot('dyk-start', 800);
// låtsas dra: spaken
await ev(() => { for (let i = 0; i < 45; i++) window.__G.dragSum = 99; });
await pg.mouse.move(W / 2, H * 0.7); await pg.mouse.down(); for (let i = 0; i < 12; i++) await pg.mouse.move(W / 2 + i * 6, H * 0.7 - i * 3);
await shot('dyk-spak', 1500);
await pg.mouse.up();
await shot('dyk-glimmer', 4000);
await ev(() => { window.__D.valKo = 1; });
await shot('val', 900);
await tapZon('kort0'); await shot('efter-val', 1200);
await ev(() => { window.__D.t = window.__D.lagerTid - 1; });
await shot('vakt', 3500);
await ev(() => { if (window.__D.vakt) window.__D.vakt.hp = 1; });
await shot('vakt-nastan', 2500);
await ev(() => { const v = window.__D.vakt; if (v) { v.hp = 0; } });
await shot('besegrad', 2500);
for (let i = 0; i < 12; i++) { const r = await ev(() => window.__R.namn); if (r === 'djup') break; if (r === 'val') await tapZon('kort0'); await pg.waitForTimeout(700); }
await shot('djup');
if (await tapZon('hem')) await shot('slut', 600);
await tapZon('tillbyn'); await shot('byn-efter', 800);
for (let i = 0; i < 4; i++) { const z = await ev(() => window.__R.namn); if (!z) break; await shot('efter-ruta-' + z); await ev(() => window.__stang()); }
await shot('byn-guide-kok');

// ---------- en spelare som kommit en bit ----------
await ev(() => { window.__D.aktiv = false; window.__G.var = 'byn'; const S = window.__S; Object.assign(S, { glimmer: 2840, djupast: 5, besegrad: 4, dyk: 9, klaraDyk: 7 }); S.stugor.smedja = 2; S.stugor.stall = 1; S.stugor.bod = 2; S.svit = { n: 4, sista: new Date().toISOString().slice(0, 10), bast: 4, forlat: '' }; S.guide.klar = true; S.kok.liv = 2; S.kok.skada = 1; S.erbj.ladaSedd = true; S.erbj.borr = true; while (window.__R.namn) window.__stang(); });
await shot('byn-vana', 600);
for (const [r, d] of [['forbered', {}], ['stuga', { k: 'kok' }], ['stuga', { k: 'bod' }], ['stuga', { k: 'smedja' }], ['stuga', { k: 'stall' }], ['butik', {}], ['gava', {}], ['karta', {}], ['vanner', {}], ['kod', { s: '12' }], ['topp', {}], ['dagens', {}], ['install', {}], ['sprak', {}], ['fler', {}], ['erbjudande', { k: 'gravarlada' }], ['notis', {}], ['paus', {}]]) {
  await ev(([r, d]) => { while (window.__R.namn) window.__stang(); window.__visa(r, d); }, [r, d]);
  await shot('ruta-' + r + (d.k ? '-' + d.k : ''), r === 'vanner' || r === 'topp' || r === 'fler' ? 900 : 250);
}
await ev(() => { while (window.__R.namn) window.__stang(); window.__dyk({ lager: 4 }); });
await shot('dyk-kristall', 5000);
await ev(() => { window.__D.t = window.__D.lagerTid - 1; });
await shot('dyk-kristall-vakt', 4000);
await ev(() => { while (window.__R.namn) window.__stang(); window.__dyk({ lager: 7 }); });
await shot('dyk-svamp', 5000);
await ev(() => { while (window.__R.namn) window.__stang(); window.__dyk({ lager: 10 }); });
await shot('dyk-glod', 5000);

console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'inga fel');
await br.close(); srv.close();
