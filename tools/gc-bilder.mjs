// Game Center-prestationernas bilder (rapporten s7): 1024×1024 PNG, ritade i spelets egen pixelkod (js/ritning.js)
// på 64×64 bildpunkter och förstorade 16 gånger utan utjämning (Drömgården-stilen: varmt, platt, sel-out-kontur).
//   node tools/gc-bilder.mjs   → app/store/gamecenter/<namn>.png
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';

const PORT = 9600 + Math.floor(Math.random() * 300);
await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 400, height: 400 } });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
await pg.waitForTimeout(800);
const bilder = await pg.evaluate(async () => {
  const RT = await import('./js/ritning.js');
  const gor = (rita) => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    // bakgrund: ritningsblått rutpapper med en varm träram (samma som appikonen)
    x.fillStyle = '#4a6fa0'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#5a80b4'; for (let i = 4; i < 64; i += 10) { x.fillRect(i, 0, 1, 64); x.fillRect(0, i, 64, 1); }
    x.fillStyle = '#7c4e2c'; x.fillRect(0, 0, 64, 3); x.fillRect(0, 61, 64, 3); x.fillRect(0, 0, 3, 64); x.fillRect(61, 0, 3, 64);
    x.fillStyle = '#b8804c'; x.fillRect(1, 1, 62, 1); x.fillRect(1, 1, 1, 62);
    rita(x);
    const s = document.createElement('canvas'); s.width = 1024; s.height = 1024;
    const y = s.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, 1024, 1024);
    return s.toDataURL('image/png').split(',')[1];
  };
  const stor = (x, b, cx, cy, k) => x.drawImage(b, Math.round(cx - (b.width * k) / 2), Math.round(cy - (b.height * k) / 2), b.width * k, b.height * k);
  return {
    // tre stjärnor över vattenhjulet: Hjulhuset med tre stjärnor
    hjulhuset: gor((x) => { stor(x, RT.hjul(1), 32, 40, 1); for (let i = 0; i < 3; i++) stor(x, RT.stjarna(true), 16 + i * 16, 12 + (i === 1 ? -2 : 1), 1); }),
    // tio dagliga banor: kalenderikonen med en kula
    dagens10: gor((x) => { stor(x, RT.ikon('dagens'), 32, 24, 2); stor(x, RT.kula('B', 'glas'), 32, 49, 2); }),
    // tio mästarstjärnor: en stor mästarstjärna och två kulor
    mastare10: gor((x) => { stor(x, RT.stjarna('m'), 32, 28, 3); stor(x, RT.kula('Y', 'glas'), 16, 51, 2); stor(x, RT.kula('R', 'glas'), 48, 51, 2); }),
    // hela kvarnen: pokalen med fyra kulor
    helakvarnen: gor((x) => { stor(x, RT.ikon('trofe'), 32, 26, 2); ['R', 'B', 'G', 'Y'].forEach((f, i) => stor(x, RT.kula(f, 'glas'), 14 + i * 12, 52, 1)); }),
  };
});
fs.mkdirSync('app/store/gamecenter', { recursive: true });
for (const [n, b64] of Object.entries(bilder)) { fs.writeFileSync(`app/store/gamecenter/${n}.png`, Buffer.from(b64, 'base64')); console.log(`app/store/gamecenter/${n}.png`); }
await br.close();
process.exit(0);
