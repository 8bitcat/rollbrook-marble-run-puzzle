// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, med en rubrik i spelets
// eget typsnitt överst (rapporten p4). Spelet ritas i ett lägre fönster under rubriken, utan skalning.
//   node tools/storebilder.mjs [en|sv|de…] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
//   node tools/storebilder.mjs alla → alla 15 språk
// Bilderna: 1 kulor i full fart på bana 38, 2 en byggd maskin på bana 27, 3 kulhissen på bana 46,
// 4 kvarnen med sex våningar, 5 vinsten med tre stjärnor, 6 kulsamlingen. Ingen meny bland de tre första.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 20000 + (process.pid % 20000); // flera språk kan köras samtidigt
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3, rub: 168 }, iphone65: { vp: [414, 896], dpr: 3, rub: 158 }, ipad: { vp: [1032, 1376], dpr: 2, rub: 230 }, iap: { vp: [414, 736], dpr: 3 } };
// rubrikerna, i bildernas ordning (alla tecken finns i typsnittet, kollas nedan)
const RUB = {
  en: ['Drop the marbles!', 'Build the run', 'Lifts, tunnels and gears', 'Fix all six floors of the mill', 'Go for three stars', 'Collect rare marbles'],
  sv: ['Släpp kulorna!', 'Bygg banan', 'Hissar, tunnlar och kugghjul', 'Laga kvarnens sex våningar', 'Sikta på tre stjärnor', 'Samla ovanliga kulor'],
  de: ['Lass die Murmeln rollen!', 'Bau die Bahn', 'Aufzüge, Tunnel und Zahnräder', 'Repariere die sechs Etagen', 'Hol dir drei Sterne', 'Sammle seltene Murmeln'],
  fr: ['Lâche les billes !', 'Construis le circuit', 'Ascenseurs, tunnels, rouages', 'Répare les six étages du moulin', 'Vise les trois étoiles', 'Collectionne des billes rares'],
  es: ['¡Suelta las canicas!', 'Construye el circuito', 'Ascensores y engranajes', 'Arregla las seis plantas', 'Ve a por tres estrellas', 'Colecciona canicas raras'],
  it: ['Lancia le biglie!', 'Costruisci la pista', 'Ascensori, tunnel e ingranaggi', 'Ripara i sei piani del mulino', 'Punta a tre stelle', 'Colleziona biglie rare'],
  pt: ['Solte as bolinhas!', 'Monte a pista', 'Elevadores e engrenagens', 'Conserte os seis andares', 'Busque as três estrelas', 'Colecione bolinhas raras'],
  nl: ['Laat de knikkers los!', 'Bouw de baan', 'Liften, tunnels en tandwielen', 'Herstel zes verdiepingen', 'Ga voor drie sterren', 'Verzamel knikkers'],
  da: ['Slip kuglerne!', 'Byg banen', 'Elevatorer og tandhjul', 'Reparér møllens seks etager', 'Gå efter tre stjerner', 'Saml sjældne kugler'],
  nb: ['Slipp kulene!', 'Bygg banen', 'Heiser, tunneler og tannhjul', 'Reparer møllas seks etasjer', 'Gå for tre stjerner', 'Samle sjeldne kuler'],
  fi: ['Päästä kuulat liikkeelle!', 'Rakenna rata', 'Hissit, tunnelit ja rattaat', 'Korjaa myllyn kuusi kerrosta', 'Tavoittele kolmea tähteä', 'Kerää harvinaisia kuulia'],
  pl: ['Wypuść kulki!', 'Zbuduj tor', 'Windy, tunele i zębatki', 'Napraw sześć pięter młyna', 'Celuj w trzy gwiazdki', 'Zbieraj rzadkie kulki'],
  tr: ['Bilyeleri bırak!', 'Pisti kur', 'Asansör, tünel, dişli', 'Değirmenin altı katını onar', 'Üç yıldız için oyna', 'Nadir bilyeler topla'],
  id: ['Lepaskan kelerengnya!', 'Bangun lintasannya', 'Lift, terowongan, dan roda gigi', 'Perbaiki keenam lantai', 'Raih tiga bintang', 'Kumpulkan kelereng langka'],
  ms: ['Lepaskan gulinya!', 'Bina laluannya', 'Lif, terowong dan gear', 'Baiki enam tingkat kilang', 'Sasarkan tiga bintang', 'Kumpul guli yang jarang'],
};
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
// en spelare en bit in: Hjulhuset klart, halva Sorteringsloftet och några kulmönster
const idag = new Date().toISOString().slice(0, 10);
const SPAR = {
  v: 1, skapad: Date.now() - 9 * 864e5,
  stjarnor: Object.fromEntries(Array.from({ length: 80 }, (_, i) => [i, i % 4 === 1 ? 2 : 3])),
  minst: {}, sparat: {}, korningar: {}, korTot: 110, klaraTot: 80, ledtradar: 6,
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
  const RH = IAP ? 0 : E.rub; // rubrikens höjd i CSS-punkter; spelet får resten
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] - RH }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('sb')) { localStorage.setItem('rollbrook.spar', s); sessionStorage.setItem('sb', '1'); } }, JSON.stringify(SPAR));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/rollbrook.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${IAP ? '&notch=1' : ''}`);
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
  // skärmbilden under en rubrik i spelets typsnitt: ett band av mörkt trä, gräddvit text, ritat i spelets bildpunkter (u)
  const bild = async (vanta = 400) => {
    await pg.waitForTimeout(vanta);
    const sk = (await pg.screenshot()).toString('base64'), txt = (RUB[lang] || RUB.en)[n];
    const url = await ev(async ({ sk, txt, W, H, RB }) => {
      const F = await import('./js/font.js'), { PAL, V } = await import('./js/skarm.js');
      if (!F.known(txt)) throw new Error('tecken saknas i typsnittet: ' + txt);
      const u = Math.max(2, Math.round(V.S / 2 * devicePixelRatio)), lw = Math.ceil(W / u), lh = Math.ceil(RB / u);
      const b = document.createElement('canvas'); b.width = lw; b.height = lh; const bx = b.getContext('2d');
      const r = (x, y, w, h, f) => { bx.fillStyle = f; bx.fillRect(x, y, w, h); };
      r(0, 0, lw, lh, PAL.tra4);
      for (let y = 9; y < lh - 3; y += 10) { r(0, y, lw, 1, PAL.tra5); r(0, y + 1, lw, 1, PAL.tra3); }
      r(0, lh - 3, lw, 1, PAL.tra3); r(0, lh - 2, lw, 2, PAL.kontur);
      const sc = (W > 2000 ? [3, 2, 1] : [2, 1]).find((k) => F.wrap(txt, lw - 16, k).length <= 2 && F.wrap(txt, lw - 16, k).length * F.LINE * k < lh - 6) || 1;
      const rader = F.wrap(txt, lw - 16, sc), rh = F.LINE * sc, y0 = Math.round((lh - 3 - rader.length * rh) / 2) + sc;
      rader.forEach((t, i) => F.text(bx, t, lw / 2, y0 + i * rh, { scale: sc, align: 'c', color: PAL.vit, shadow: PAL.tra5, outline: PAL.kontur }));
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      x.drawImage(b, 0, 0, lw * u, lh * u);
      const im = new Image(); im.src = 'data:image/png;base64,' + sk; await im.decode();
      x.drawImage(im, 0, RB);
      return c.toDataURL('image/png');
    }, { sk, txt, W: E.vp[0] * E.dpr, H: E.vp[1] * E.dpr, RB: RH * E.dpr });
    fs.writeFileSync(path.join(mapp, `${enh}-${++n}.png`), Buffer.from(url.split(',')[1], 'base64'));
  };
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
  // 3. kulhissen på bana 46 (Hisshuset), mitt i körningen
  await bygg(45); await kor();
  await bild(1600);
  // 4. kvarnen med sex våningar
  await ev(() => { while (window.__R.namn) window.__stang(); window.__kvarn(); while (window.__R.namn) window.__stang(); });
  await bild(900);
  // 5. vinsten på bana 44
  await bygg(43); await kor();
  await pg.waitForFunction(() => window.__R.namn === 'vinst', null, { timeout: 30000 }).catch(() => fel.push(`${lang} ${enh}: ingen vinst på bana 44`));
  await bild(1500);
  // 6. kulsamlingen
  await ev(() => { while (window.__R.namn) window.__stang(); window.__visa('samling', {}); });
  await bild(500);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
