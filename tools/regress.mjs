// Regressionsprov: varje bana och dagens bana ska klaras med sin lösning (även med de puffar fabriken provar),
// och inte utan delar. Kör efter varje ändring i fysik.js:  node tools/regress.mjs
import M from './matter.mjs';
import { korHela } from '../js/fysik.js';
import { BANOR, DAGENS } from '../js/banor.js';
const del = (l) => l.map(([t, k, r]) => ({ t, k, r }));
let fel = 0;
const prova = (namn, b) => {
  if (!b) return;
  const ok = [0, 0.004, 0.013].every((puff) => korHela(M, b, del(b.losning), { puff }).klar);
  const tom = korHela(M, b, []).klar;
  if (!ok || tom) { fel++; console.log(`✗ ${namn}: ${!ok ? 'lösningen klarar inte' : 'klaras utan delar'}`); }
};
BANOR.forEach((b, i) => prova('bana ' + (i + 1), b));
DAGENS.forEach((b, i) => prova('dagens ' + i, b));
console.log(fel ? `${fel} FEL` : `✓ ${BANOR.filter(Boolean).length} banor och ${DAGENS.length} dagens klaras med sina lösningar`);
process.exit(fel ? 1 : 0);
