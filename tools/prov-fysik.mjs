// Snabbprov av fysiken: kör en bana med en lösning och skriver ut var kulorna hamnade.
import M from './matter.mjs';
import { korHela } from '../js/fysik.js';

const bana = {
  karta: [
    '..1.....',
    '........',
    '........',
    '........',
    '........',
    '........',
    '........',
    '........',
    '........',
    '........',
    '........',
    '....R...',
  ],
  kulor: ['RRR'],
};
const t0 = performance.now();
for (const [namn, delar] of [
  ['ingen', []],
  ['ramp', [['r', 2, 3]]],
  ['ramp2', [['r', 2, 3], ['r', 3, 4]]],
  ['ramp+tratt', [['r', 2, 3], ['v', 4, 6]]],
  ['ramp i rad', [['r', 2, 3], ['r', 3, 3]]],
  ['studs', [['o', 2, 4]]],
  ['vaxel', [['x', 2, 3]]],
  ['magnet', [['m', 2, 5]]],
]) {
  const r = korHela(M, bana, delar.map(([t, k, r]) => ({ t, k, r })));
  console.log(namn.padEnd(12), r.klar ? 'KLAR' : '    ', `rätt ${r.ratt} fel ${r.fel} ute ${r.ute} fast ${r.fast}`, `tid ${r.tid.toFixed(1)}`, JSON.stringify(r.kulor.map((k) => [k.x, k.y, k.kopp])));
}
console.log('ms', Math.round(performance.now() - t0));
