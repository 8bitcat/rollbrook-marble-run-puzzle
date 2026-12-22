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
  const { MARKEN } = await import('./tools/markbilder.js');
  return Object.fromEntries(Object.entries(MARKEN).map(([n, rita]) => {
    const s = document.createElement('canvas'); s.width = s.height = 1024; const y = s.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(rita(), 0, 0, 1024, 1024);
    return [n, s.toDataURL('image/png').split(',')[1]];
  }));
});
fs.mkdirSync('app/store/gamecenter', { recursive: true });
for (const [n, b64] of Object.entries(bilder)) { fs.writeFileSync(`app/store/gamecenter/${n}.png`, Buffer.from(b64, 'base64')); console.log(`app/store/gamecenter/${n}.png`); }
await br.close();
process.exit(0);
