// Bilderna till App Store-händelsen «Vårfloden i kvarnen» (rapporten p6, app/tools/asc-event.mjs): kortet 1920×1080
// (kort.jpg) och sidan 1080×1920 (sida.jpg) per språk, ur riktigt spel: bana 38 med Bubbliga kulan i full fart.
// Inga rubriker: App Store skriver händelsens namn själv. Spelet ritar själv i skala 4 på båda (kortet tas ur ett
// 1920×1920-fönster och skärs till 1080 på höjden), så pixlarna är lika stora och skarpa.
//   node tools/event-bilder.mjs [en,sv,…]  → app/store/event/varfloden/<mapp>/{kort,sida}.jpg
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9400 + Math.floor(Math.random() * 300);
// bildmapp (asc-event.mjs BILDMAPP) → spelets språk
const MAPPAR = { en: 'en', sv: 'sv', de: 'de', fr: 'fr', es: 'es', it: 'it', br: 'pt', nl: 'nl', da: 'da', nb: 'nb', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', ms: 'ms' };
const valda = process.argv[2] ? process.argv[2].split(',') : Object.keys(MAPPAR);
const idag = new Date().toISOString().slice(0, 10);
const SPAR = {
  v: 1, skapad: Date.now() - 9 * 864e5,
  stjarnor: Object.fromEntries(Array.from({ length: 80 }, (_, i) => [i, 3])),
  minst: {}, sparat: {}, korningar: {}, korTot: 110, klaraTot: 80, ledtradar: 6,
  skal: { glas: 1, bubbla: 1 }, valtSkal: 'bubbla',
  svit: { n: 5, sista: idag, bast: 5, forlat: '' }, gava: { i: 4, sista: idag },
  erbj: { lada: 0, ladaSedd: true, nyckel: true, hela: true }, guide: { steg: 9, klar: true },
  dagar: [idag], nick: 'Sunny Beaver 42', ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, ny_tratt: true, ny_studs: true, ny_vaxel: true, ny_sluss: true, ny_magnet: true, ny_tunnel: true },
};
// [namn, fönster B, fönster H, utsnittets överkant, utsnittets höjd]: kortet visar brädet från tratten till sorteringslådorna
const BILDER = [['kort', 1920, 1920, 150, 1080], ['sida', 1080, 1920, 0, 1920]];
const BANA = 37, VANTA = +(process.env.VANTA || 1100);
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required'] });
for (const mapp of valda) for (const [namn, W, H, UY, UH] of BILDER) {
  const lang = MAPPAR[mapp];
  const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  pg.on('pageerror', (e) => fel.push(`${mapp} ${namn}: ${e.message}`));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('eb')) { localStorage.setItem('rollbrook.spar', s); sessionStorage.setItem('eb', '1'); } }, JSON.stringify(SPAR));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/rollbrook.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}`);
  await pg.waitForFunction(() => !!window.__G, null, { timeout: 20000 });
  // bana 38 med lösningen utlagd, och körningen igång
  await pg.evaluate(async (nr) => {
    while (window.__R.namn) window.__stang();
    window.__spela(nr);
    while (window.__R.namn) window.__stang();
    const m = await import('./js/spel.js'), D = await import('./js/data.js');
    for (const [t, x, y] of m.SP.bana.losning) m.lagg(D.TECKEN_TYP[t], x, y, t);
    m.kor();
  }, BANA);
  await pg.waitForTimeout(VANTA);
  const ut = path.join(ROOT, 'app', 'store', 'event', 'varfloden', mapp);
  fs.mkdirSync(ut, { recursive: true });
  await pg.screenshot({ path: path.join(ut, namn + '.jpg'), type: 'jpeg', quality: 92, clip: { x: 0, y: UY, width: W, height: UH } });
  const S = await pg.evaluate(() => window.__V.S);
  console.log(`✓ ${mapp}/${namn}.jpg (${W}×${UH}, skala ${S})`);
  await pg.close();
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
