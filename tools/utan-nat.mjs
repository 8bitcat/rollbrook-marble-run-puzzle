// Prov för Apple 2.1(a): första start utan nät. Alla anrop utanför den lokala servern avbryts (som flygplansläge).
// node tools/utan-nat.mjs → shots/utan-nat-*.png, skriver fel och om spelet går att spela.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 300);
await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const fel = [];
let avbrutna = 0;
pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message));
await pg.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(`http://127.0.0.1:${PORT}`)) return r.continue(); avbrutna++; return r.abort('internetdisconnected'); });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&notch=1`);
await pg.waitForTimeout(2500);
fs.mkdirSync('shots', { recursive: true });
await pg.screenshot({ path: 'shots/utan-nat-1-start.png' });
const lage = await pg.evaluate(() => ({ bana: window.__SP?.nr, bygger: !!window.__SP?.bana }));
await pg.evaluate(() => { window.__stang(); window.__kvarn(); });
await pg.waitForTimeout(800);
await pg.screenshot({ path: 'shots/utan-nat-2-kvarn.png' });
await pg.evaluate(() => window.__visa('butik'));
await pg.waitForTimeout(800);
await pg.screenshot({ path: 'shots/utan-nat-3-butik.png' });
console.log(JSON.stringify({ lage, avbrutna, fel }));
await br.close();
process.exit(0);
