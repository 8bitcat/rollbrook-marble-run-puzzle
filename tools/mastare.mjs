// Mästarstjärnan (rapporten s4): vilka banor går att klara med en del färre än målet (par − 1)?
//   node tools/mastare.mjs            söker alla banor (8 processer) och skriver js/mastare.js
//   node tools/mastare.mjs <nr>       söker en bana och skriver svaret som JSON på sista raden
// Sökningen: ta bort en del ur banans lösning och flytta sedan en av de kvarvarande delarna till varje ledig ruta och
// vridning. För par 2 blir det alla lösningar med en del. En lösning räknas bara om den klaras vid alla tre
// släpptiderna, som i banfabriken (tools/generera.mjs), så att den inte hänger på en slump.
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import M from './matter.mjs';
import { KOL, RAD, korHela, upptagen } from '../js/fysik.js';
import { BANOR } from '../js/banor.js';
import { TECKEN_TYP } from '../js/data.js';

const HAR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HAR, '..');
const arg = process.argv[2];

function sok(nr) {
  const bana = BANOR[nr];
  const los = (bana.losning || []).map(([t, k, r]) => ({ t, k, r }));
  if (bana.par < 2 || los.length < 2) return null;
  const klarar = (d) => [0, 0.004, 0.013].every((puff) => korHela(M, bana, d, { puff }).klar);
  // tecknen som lådan har, och hur många av varje sort
  const tecken = Object.keys(TECKEN_TYP).filter((t) => bana.lada[TECKEN_TYP[t]]);
  const ryms = (d) => { const n = {}; for (const x of d) n[TECKEN_TYP[x.t]] = (n[TECKEN_TYP[x.t]] || 0) + 1; return Object.entries(n).every(([typ, c]) => c <= (bana.lada[typ] || 0)); };
  const rutor = [];
  for (let k = 0; k < KOL; k++) for (let r = 1; r < RAD - 1; r++) if (!upptagen(bana, k, r)) rutor.push([k, r]);
  const sett = new Set();
  for (let i = 0; i < los.length; i++) {
    const bas = los.filter((_, j) => j !== i);
    if (klarar(bas)) return bas;
    for (let j = 0; j < bas.length; j++) {
      const ovriga = bas.filter((_, q) => q !== j);
      for (const [k, r] of rutor) {
        if (ovriga.some((d) => d.k === k && d.r === r)) continue;
        for (const t of tecken) {
          const kand = [...ovriga, { t, k, r }];
          const nyckel = kand.map((d) => `${d.t}${d.k},${d.r}`).sort().join(' ');
          if (sett.has(nyckel)) continue;
          sett.add(nyckel);
          if (!ryms(kand)) continue;
          // snabbt försök först, de tre släpptiderna bara när det ser lovande ut
          if (!korHela(M, bana, kand).klar) continue;
          if (klarar(kand)) return kand;
        }
      }
    }
  }
  return null;
}

if (arg != null) {
  const t0 = Date.now(), svar = sok(+arg);
  console.log(JSON.stringify({ nr: +arg, par: BANOR[+arg].par, los: svar && svar.map((d) => [d.t, d.k, d.r]), s: Math.round((Date.now() - t0) / 1000) }));
} else {
  const nr = BANOR.map((_, i) => i).filter((i) => BANOR[i].par >= 2);
  const svar = {};
  let nasta = 0, igang = 0;
  await new Promise((klart) => {
    const starta = () => {
      while (igang < 8 && nasta < nr.length) {
        const i = nr[nasta++]; igang++;
        const p = spawn(process.execPath, [fileURLToPath(import.meta.url), String(i)], { cwd: ROOT });
        let ut = '';
        p.stdout.on('data', (d) => { ut += d; });
        p.on('close', () => {
          igang--;
          try { const j = JSON.parse(ut.trim().split('\n').pop()); svar[j.nr] = j.los; console.log(`bana ${j.nr + 1} (par ${j.par}): ${j.los ? 'mästare med ' + j.los.length : 'nej'} · ${j.s} s`); } catch { console.log(`bana ${i + 1}: fel`); }
          if (nasta >= nr.length && igang === 0) klart(); else starta();
        });
      }
    };
    starta();
  });
  const rader = Object.keys(svar).map(Number).sort((a, b) => a - b).filter((i) => svar[i]).map((i) => `  ${i}: ${JSON.stringify(svar[i])},`);
  fs.writeFileSync(path.join(ROOT, 'js', 'mastare.js'), `// Banor som går att klara med en del färre än målet (mästarstjärnan, rapporten s4). Skapad av tools/mastare.mjs.\n// bananummer (0-baserat) → en lösning med par − 1 delar [tecken, kolumn, rad]\nexport const MASTARE = {\n${rader.join('\n')}\n};\n`);
  console.log(`✓ ${rader.length} av ${nr.length} banor har en mästarlösning → js/mastare.js`);
}
