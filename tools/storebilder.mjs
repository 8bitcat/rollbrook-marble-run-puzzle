// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
//   node tools/storebilder.mjs alla → alla 15 språk
// Bilderna: 1 kulor i full fart på bana 38, 2 en byggd maskin på bana 27, 3 vinsten med tre stjärnor,
// 4 kvarnen, 5 Sorteringsloftets banor, 6 kulsamlingen.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
// en spelare en bit in: Hjulhuset klart, halva Sorteringsloftet och några kulmönster
const idag = new Date().toISOString().slice(0, 10);
const SPAR = {
  v: 1, skapad: Date.now() - 9 * 864e5,
  stjarnor: Object.fromEntries(Array.from({ length: 44 }, (_, i) => [i, i % 4 === 1 ? 2 : 3])),
  minst: {}, sparat: {}, korningar: {}, korTot: 60, klaraTot: 44, ledtradar: 6,
  skal: { glas: 1, virvel: 1, kattoga: 1, prick: 1, stjarna: 1, rand: 1, bubbla: 1, kvarn: 1 }, valtSkal: 'glas',
  svit: { n: 5, sista: idag, bast: 5, forlat: '' }, gava: { i: 4, sista: idag },
  erbj: { lada: 0, ladaSedd: true, nyckel: true, hela: true }, guide: { steg: 9, klar: true },
  dagar: [idag], nick: 'Sunny Beaver 42', ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, ny_tratt: true, ny_studs: true, ny_vaxel: true, ny_sluss: true, ny_magnet: true, ny_tunnel: true },
};
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required'] });
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('sb')) { localStorage.setItem('rollbrook.spar', s); sessionStorage.setItem('sb', '1'); } }, JSON.stringify(SPAR));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/rollbrook.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}`);
  await pg.waitForFunction(() => !!window.__G, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  await ev(() => { while (window.__R.namn) window.__stang(); });
  await pg.waitForTimeout(500);
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => window.__visa('butik', {}));
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  // banan med lösningen utlagd (som en spelare som byggt klart)
  const bygg = (nr) => ev(async (nr) => {
    while (window.__R.namn) window.__stang();
    window.__spela(nr);
    while (window.__R.namn) window.__stang();
    const m = await import('./js/spel.js'), D = await import('./js/data.js');
    for (const [t, x, y] of m.SP.bana.losning) m.lagg(D.TECKEN_TYP[t], x, y, t);
  }, nr);
  const kor = () => ev(async () => { const m = await import('./js/spel.js'); m.kor(); });

  // 1. kulorna i full fart på bana 38
  await bygg(37); await kor();
  await bild(1500);
  // 2. en byggd maskin på bana 27 (magneter och tunnlar), innan KÖR
  await bygg(26);
  await bild(500);
  // 3. vinsten på bana 44
  await bygg(43); await kor();
  await pg.waitForFunction(() => window.__R.namn === 'vinst', null, { timeout: 30000 }).catch(() => fel.push(`${lang} ${enh}: ingen vinst på bana 44`));
  await bild(1500);
  // 4. kvarnen
  await ev(() => { while (window.__R.namn) window.__stang(); window.__kvarn(); while (window.__R.namn) window.__stang(); });
  await bild(900);
  // 5. Sorteringsloftets banor
  await ev(() => window.__visa('banval', { v: 1 }));
  await bild(500);
  // 6. kulsamlingen
  await ev(() => { while (window.__R.namn) window.__stang(); window.__visa('samling', {}); });
  await bild(500);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
