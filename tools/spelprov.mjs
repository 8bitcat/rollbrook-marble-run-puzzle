// Spelprov med riktiga tryck: drar varje del i lösningen från lådan till sin ruta, vänder den om det behövs, trycker KÖR
// och kollar att banan klaras. Provar också att verkstadens låda (två rader) går att dra ur och hur många färger tavlan har (GIF:en tål 256).
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9900 + Math.floor(Math.random() * 90), srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11'] });
let fel = 0;
async function prov(nr, W, H, D) {
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: D }), pg = await ctx.newPage();
  pg.on('pageerror', (e) => { fel++; console.log(`bana ${nr + 1}: ${e.message}`); });
  await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`); await pg.waitForFunction(() => window.__visa && window.__zon); await pg.waitForTimeout(300);
  const los = await pg.evaluate(async (nr) => {
    const S = window.__S, st = () => { for (let i = 0; i < 9 && window.__R.namn; i++) window.__stang(); };
    S.guide.klar = true; for (let i = 0; i < (nr < 0 ? 135 : Math.max(nr, 5)); i++) S.stjarnor[i] = 3; for (const k of ['tratt', 'studs', 'vaxel', 'sluss', 'magnet', 'tunnel', 'hiss', 'deltunnel', 'kugg']) S.sett[k] = 1;
    st(); if (nr < 0) { window.__kvarn(); await new Promise((r) => setTimeout(r, 700)); st(); window.__zon('verkstad').gor(); } else window.__spela(nr);
    await new Promise((r) => setTimeout(r, 600)); st(); await new Promise((r) => setTimeout(r, 100));
    return nr < 0 ? [['k', 3, 5]] : (await import('./js/spel.js')).SP.bana.losning;
  }, nr);
  const css = (x, y) => pg.evaluate(([x, y]) => { const r = document.getElementById('spel').getBoundingClientRect(), V = window.__V; return [x * r.width / V.W, y * r.height / V.H]; }, [x, y]);
  for (const [t, k, r] of los) {
    await pg.waitForFunction((t) => window.__zon('lada_' + t), await pg.evaluate(async (t) => (await import('./js/data.js')).TECKEN_TYP[t], t), { timeout: 4000 }).catch(async () => { console.log(`bana ${nr + 1}: lådan syns inte`, JSON.stringify(await pg.evaluate(() => [window.__R.namn, window.__SP.laget, window.__SP.nr, window.__G.vy]))); await pg.screenshot({ path: `tools/out/spelprov-${nr}.png` }); throw new Error('ingen låda'); });
    const m = await pg.evaluate(async ([t, k, r]) => { const { L, cellXY } = await import('./js/spelvy.js'), { TECKEN_TYP } = await import('./js/data.js'); const z = window.__zon('lada_' + TECKEN_TYP[t]), c = cellXY(k, r); return { a: [z.x + z.w / 2, z.y + z.h / 2], b: [c.x + 12, c.y + 12] }; }, [t, k, r]);
    const a = await css(...m.a), b = await css(...m.b);
    await pg.mouse.move(...a); await pg.mouse.down(); await pg.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 3 }); await pg.mouse.move(...b, { steps: 3 }); await pg.mouse.up(); await pg.waitForTimeout(80);
    for (let i = 0; i < 2; i++) { const nu = await pg.evaluate(([k, r]) => window.__SP.delar.find((d) => d.k === k && d.r === r)?.t, [k, r]); if (nu === t) break; if (!nu) { fel++; console.log(`bana ${nr + 1}: delen ${t} hamnade inte i rutan ${k},${r}`); break; } await pg.mouse.click(...b); await pg.waitForTimeout(80); }
  }
  if (nr >= 0) {
    const z = await pg.evaluate(() => { const z = window.__zon('kor'); return [z.x + z.w / 2, z.y + z.h / 2]; }); await pg.mouse.click(...await css(...z));
    await pg.waitForTimeout(1500);
    const farger = await pg.evaluate(async () => { const { L } = await import('./js/spelvy.js'), d = document.getElementById('spel').getContext('2d').getImageData(L.bx, L.by, 192, 288).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return s.size; });
    const klar = await pg.waitForFunction(() => window.__SP.laget === 'klar', null, { timeout: 25000 }).then(() => pg.evaluate(() => window.__SP.res.klar), () => false);
    if (!klar) fel++; console.log(`${klar ? '✓' : '✗'} bana ${nr + 1} (${W}×${H}): dragen och klarad, ${farger} färger på tavlan`);
  } else console.log('✓ verkstaden: del dragen från andra raden');
  await ctx.close();
}
await Promise.allSettled([prov(0, 390, 844, 3), prov(12, 375, 667, 2), prov(37, 430, 932, 3), prov(54, 390, 844, 3), prov(76, 820, 1180, 2), prov(92, 390, 844, 3), prov(107, 375, 667, 2), prov(124, 390, 844, 3), prov(-1, 390, 844, 3)]).then((a) => a.forEach((x) => { if (x.status === 'rejected') { fel++; console.log('✗', x.reason.message.split('\n')[0]); } }));
console.log(fel ? `${fel} FEL` : 'inga fel'); await br.close(); srv.close(); process.exit(fel ? 1 : 0);
