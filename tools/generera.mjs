// Banfabriken: tar fram en bana i taget med en lösning som är provad i fysiken.
//   node tools/generera.mjs <nr|d<nr>> [frö]      → tools/gen/<nr>.json
//   node tools/generera.mjs alla                  → kör alla banor parallellt (20 processer) och skriver js/banor.js
// Så görs en bana: slumpa hinkar, kulor och fasta saker → lägg ut en slumpad lösning → kulorna rullar ner i en rad
// med koppar under hela tavlan → ställ en kopp i rätt färg där varje färg landade → prova att banan klaras med
// lösningen (även när kulorna släpps lite senare, så att den inte hänger på en slump), att den INTE klaras utan delar,
// och ta bort delar ur lösningen så länge den fortfarande klaras. Det som blir kvar är banans «par» (tre stjärnor).
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import M from './matter.mjs';
import { KOL, RAD, korHela, upptagen } from '../js/fysik.js';

const HAR = path.dirname(fileURLToPath(import.meta.url));
const UT = path.join(HAR, 'gen');

// ---------- banornas ordning: vad som är nytt och hur svårt ----------
// delar: vad lösningen får använda · ny: lösningen måste ha minst en av dessa · hinkar/kulor/farger: [min, max]
const F = (o) => ({ hinkar: [1, 1], kulor: [2, 3], farger: [1, 1], stenar: [0, 0], par: [1, 2], extra: 1, fast: [], ...o });
export const PLAN = [
  // Våning 1: Hjulhuset – rännor, trattar och studsar
  F({ delar: ['r'], kulor: [2, 2], par: [1, 1], extra: 0 }),
  F({ delar: ['r'], kulor: [3, 3], par: [1, 1] }),
  F({ delar: ['r'], par: [2, 2] }),
  F({ delar: ['r', 'v'], ny: ['v'], par: [1, 2] }),
  F({ delar: ['r', 'v'], ny: ['v'], par: [2, 2], stenar: [1, 1] }),
  F({ delar: ['r', 'v'], hinkar: [2, 2], farger: [2, 2], kulor: [2, 2], par: [1, 2] }),
  F({ delar: ['r', 'v', 'o'], ny: ['o'], par: [1, 2] }),
  F({ delar: ['r', 'v', 'o'], ny: ['o'], par: [2, 2], stenar: [1, 2] }),
  F({ delar: ['r', 'o'], hinkar: [2, 2], farger: [2, 2], kulor: [2, 3], par: [2, 3] }),
  F({ delar: ['r', 'v', 'o'], par: [3, 3], stenar: [1, 2] }),
  F({ delar: ['r', 'v', 'o'], hinkar: [2, 2], farger: [2, 2], par: [2, 3], stenar: [1, 2] }),
  F({ delar: ['r', 'v', 'o'], hinkar: [2, 3], farger: [2, 3], kulor: [2, 2], par: [2, 3], stenar: [1, 3] }),
  F({ delar: ['r', 'v', 'o'], hinkar: [2, 2], farger: [2, 2], par: [3, 4], stenar: [2, 3] }),
  F({ delar: ['r', 'v', 'o'], hinkar: [3, 3], farger: [3, 3], kulor: [2, 2], par: [3, 4], stenar: [1, 3] }),
  F({ delar: ['r', 'v', 'o'], hinkar: [2, 3], farger: [2, 3], par: [4, 5], stenar: [2, 4] }),
  // Våning 2: Sorteringsloftet – växlar, färgslussar, magnetrännor och tunnlar
  F({ delar: ['r', 'x'], ny: ['x'], blandat: true, farger: [2, 2], kulor: [4, 4], par: [1, 2] }),
  F({ delar: ['r', 'x', 'v'], ny: ['x'], blandat: true, farger: [2, 2], kulor: [4, 4], par: [2, 3] }),
  F({ delar: ['r', 'x', 'o'], ny: ['x'], blandat: true, farger: [2, 2], kulor: [4, 4], par: [2, 3], stenar: [1, 2] }),
  F({ delar: ['r'], fast: ['sluss'], blandat: true, farger: [2, 2], kulor: [4, 4], par: [1, 2] }),
  F({ delar: ['r', 'S'], ny: ['S'], blandat: true, farger: [2, 2], kulor: [4, 4], par: [2, 3] }),
  F({ delar: ['r', 'v', 'S', 'x'], blandat: true, farger: [2, 2], kulor: [4, 5], par: [2, 3], stenar: [1, 2] }),
  F({ delar: ['r', 'v', 'o', 'S'], hinkar: [2, 2], blandat: true, farger: [3, 3], kulor: [3, 3], par: [2, 4], stenar: [1, 2] }),
  F({ delar: ['r', 'v', 'o', 'x'], hinkar: [1, 2], blandat: true, farger: [2, 3], kulor: [3, 4], par: [3, 4], stenar: [1, 3] }),
  F({ delar: ['r', 'm'], ny: ['m'], par: [1, 2], stenar: [1, 2] }),
  F({ delar: ['r', 'm', 'v'], ny: ['m'], hinkar: [2, 2], farger: [2, 2], par: [2, 3], stenar: [1, 2] }),
  F({ delar: ['r', 'v'], fast: ['tunnel'], par: [1, 2], stenar: [1, 2] }),
  F({ delar: ['r', 'v', 'o', 'm'], fast: ['tunnel'], hinkar: [2, 2], farger: [2, 2], par: [2, 3], stenar: [1, 2] }),
  F({ delar: ['r', 'v', 'x', 'S'], blandat: true, hinkar: [1, 2], farger: [2, 3], kulor: [4, 4], par: [3, 4], stenar: [1, 3] }),
  F({ delar: ['r', 'v', 'o', 'm', 'x'], hinkar: [2, 3], blandat: true, farger: [3, 3], kulor: [2, 3], par: [3, 4], stenar: [2, 3] }),
  F({ delar: ['r', 'v', 'o', 'm', 'x', 'S'], hinkar: [2, 2], blandat: true, farger: [3, 3], kulor: [3, 4], par: [4, 5], stenar: [2, 4] }),
  // Våning 3: Kvarnstenen – allt på en gång, fler färger och fler stenar
  ...Array.from({ length: 15 }, (_, i) => F({
    delar: ['r', 'v', 'o', 'x', 'm', 'S'], hinkar: [2, i < 7 ? 2 : 3], blandat: i % 2 === 1, farger: [2, i < 5 ? 3 : 4], kulor: [2, 4],
    par: [3 + (i >= 6 ? 1 : 0), 4 + (i >= 10 ? 1 : 0)], stenar: [2, 4 + (i >> 2)], fast: i % 4 === 3 ? ['tunnel'] : i % 5 === 2 ? ['sluss'] : [],
  })),
  // Våning 4: Hisshuset – kulhissen (h/H) lyfter kulan två rader (rapporten s1)
  F({ delar: ['r', 'h'], ny: ['h'], par: [1, 2], stenar: [0, 1] }),
  F({ delar: ['r', 'v', 'h'], ny: ['h'], par: [2, 2], stenar: [1, 1] }),
  F({ delar: ['r', 'h', 'o'], ny: ['h'], hinkar: [2, 2], farger: [2, 2], par: [2, 3], stenar: [1, 2] }),
  ...Array.from({ length: 12 }, (_, i) => F({
    delar: ['r', 'v', 'o', 'x', 'm', 'S', 'h'].slice(0, 4 + (i % 4)).concat(i % 4 >= 3 ? [] : ['h']), ny: i % 3 === 2 ? undefined : ['h'],
    hinkar: [2, i < 6 ? 2 : 3], blandat: i % 2 === 1, farger: [2, i < 4 ? 3 : 4], kulor: [2, 4],
    par: [3 + (i >= 6 ? 1 : 0), 4 + (i >= 8 ? 1 : 0)], stenar: [1, 3 + (i >> 2)],
  })),
  // Våning 5: Tunnelkällaren – tunneln spelaren lägger (u in, U ut), ofta förbi stenar
  F({ delar: ['r', 'u'], ny: ['u'], par: [2, 2], stenar: [1, 2] }),
  F({ delar: ['r', 'v', 'u'], ny: ['u'], par: [2, 3], stenar: [2, 3] }),
  F({ delar: ['r', 'o', 'u'], ny: ['u'], hinkar: [2, 2], farger: [2, 2], par: [2, 3], stenar: [2, 3] }),
  ...Array.from({ length: 12 }, (_, i) => F({
    delar: ['r', 'v', 'o', 'x', 'h', 'S', 'm'].slice(0, 3 + (i % 5)).concat(['u']), ny: i % 3 === 2 ? undefined : ['u'],
    hinkar: [2, i < 6 ? 2 : 3], blandat: i % 2 === 0, farger: [2, i < 4 ? 3 : 4], kulor: [2, 4],
    par: [3 + (i >= 5 ? 1 : 0), 4 + (i >= 8 ? 1 : 0)], stenar: [2, 4 + (i >> 2)], fast: i % 5 === 4 ? ['tunnel'] : [],
  })),
  // Våning 6: Kvarnhjulets topp – kugghjulsrännan (k/K) som vänds var 1,4 s, och allt det andra
  F({ delar: ['r', 'k'], ny: ['k'], kulor: [3, 4], par: [1, 2], stenar: [0, 1] }),
  F({ delar: ['r', 'v', 'k'], ny: ['k'], kulor: [3, 4], par: [2, 2], stenar: [1, 2] }),
  F({ delar: ['r', 'k', 'o'], ny: ['k'], hinkar: [2, 2], farger: [2, 2], kulor: [3, 4], par: [2, 3], stenar: [1, 2] }),
  ...Array.from({ length: 12 }, (_, i) => F({
    delar: ['r', 'v', 'o', 'x', 'm', 'S', 'h', 'u'].slice(0, 3 + (i % 6)).concat(['k']), ny: i % 3 === 2 ? undefined : ['k'],
    hinkar: [2, i < 5 ? 2 : 3], blandat: i % 2 === 1, farger: [2, i < 3 ? 3 : 4], kulor: [2, 4],
    par: [3 + (i >= 4 ? 1 : 0), 4 + (i >= 7 ? 1 : 0)], stenar: [2, 4 + (i >> 2)],
  })),
  // Våning 7–9 (balansen 23 dec): delar som redan sitter fast på tavlan. behovs = lösningen ska inte klaras om de fasta delarna tas bort.
  // Våning 7: Vattenloftet – fasta kulhissar och magnetrännor
  F({ delar: ['r', 'v'], fast: ['hiss'], behovs: true, kulor: [2, 3], par: [1, 2], stenar: [0, 1] }),
  F({ delar: ['r', 'v', 'o'], fast: ['hiss'], behovs: true, hinkar: [2, 2], farger: [2, 2], par: [2, 3], stenar: [1, 1] }),
  F({ delar: ['r', 'v', 'h'], fast: ['magnet'], behovs: true, hinkar: [2, 2], farger: [2, 2], par: [2, 3], stenar: [1, 2] }),
  ...Array.from({ length: 12 }, (_, i) => F({
    delar: ['r', 'v', 'o', 'x', 'm', 'S', 'h', 'u'].slice(0, 3 + (i % 6)), fast: [['hiss'], ['magnet'], ['hiss', 'magnet']][i % 3], behovs: true,
    hinkar: [2, i < 6 ? 2 : 3], blandat: i % 2 === 1, farger: [2, i < 4 ? 3 : 4], kulor: [2, 4],
    par: [3, i < 5 ? 3 : 4], stenar: [1, 2 + (i >> 2)],
  })),
  // Våning 8: Kuggrummet – fasta kugghjulsrännor och växlar
  F({ delar: ['r', 'v'], fast: ['kugg'], behovs: true, kulor: [3, 4], par: [1, 2], stenar: [0, 1] }),
  F({ delar: ['r', 'v', 'k'], fast: ['vaxel'], behovs: true, blandat: true, farger: [2, 2], kulor: [4, 4], par: [2, 3], stenar: [0, 1] }),
  F({ delar: ['r', 'o', 'v'], fast: ['kugg'], behovs: true, hinkar: [2, 2], farger: [2, 2], kulor: [2, 4], par: [2, 3], stenar: [1, 2] }),
  ...Array.from({ length: 12 }, (_, i) => F({
    delar: ['r', 'v', 'o', 'm', 'x', 'S', 'k', 'h'].slice(0, 3 + (i % 6)), fast: [['kugg'], ['vaxel'], ['kugg', 'studsar']][i % 3], behovs: true,
    hinkar: [i % 3 === 1 ? 1 : 2, i < 6 ? 2 : 3], blandat: i % 2 === 1 || i % 3 === 1, farger: [2, i < 4 ? 3 : 4], kulor: [2, 4],
    par: [3, i < 4 ? 3 : 4], stenar: [1, 2 + (i >> 2)],
  })),
  // Våning 9: Vindkammaren – två fasta delar åt gången, med hela lådan
  ...Array.from({ length: 15 }, (_, i) => F({
    delar: ['r', 'v', 'o', 'x', 'm', 'S', 'h', 'k', 'u'].slice(0, 4 + (i % 6)), fast: [['hiss', 'kugg'], ['tunnel', 'magnet'], ['vaxel', 'hiss'], ['kugg', 'magnet'], ['tunnel', 'kugg']][i % 5], behovs: true,
    hinkar: [2, i < 8 ? 2 : 3], blandat: i % 2 === 0, farger: [2, i < 4 ? 3 : 4], kulor: [2, 4],
    par: [i < 2 ? 2 : 3, 4], stenar: [1, 3],
  })),
];
// dagens bana: en egen hög, blandade delar, par 2–4
const DAGENS = Array.from({ length: 60 }, (_, i) => F({
  delar: ['r', 'v', 'o', 'x', 'm', 'S'].slice(0, 3 + (i % 4)), hinkar: [1, 3], blandat: i % 3 === 0, farger: [1, 3], kulor: [2, 4],
  par: [2, 4], stenar: [1, 3], fast: i % 7 === 3 ? ['tunnel'] : [],
}));

// ---------- slump med frö ----------
function rng(fro) {
  let a = fro >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.val = (arr) => arr[Math.floor(f() * arr.length)];
  f.blanda = (arr) => { const b = [...arr]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  return f;
}
const FARG = ['R', 'B', 'G', 'Y'];
const typAv = (t) => ({ r: 'ramp', l: 'ramp', v: 'tratt', o: 'studs', x: 'vaxel', X: 'vaxel', m: 'magnet', n: 'magnet', h: 'hiss', H: 'hiss', u: 'tunnel', U: 'tunnel', k: 'kugg', K: 'kugg', R: 'sluss', B: 'sluss', G: 'sluss', Y: 'sluss' }[t]);
// lösningen har den nya delen (växel/magnet/sluss/hiss/kugge i båda riktningar, tunneln som ett helt par)
const harNy = (los, ny) => ny.some((t) => ({
  x: () => los.some((d) => d.t === 'x' || d.t === 'X'), m: () => los.some((d) => d.t === 'm' || d.t === 'n'),
  S: () => los.some((d) => 'RBGY'.includes(d.t)), h: () => los.some((d) => d.t === 'h' || d.t === 'H'),
  k: () => los.some((d) => d.t === 'k' || d.t === 'K'), u: () => los.some((d) => d.t === 'u') && los.some((d) => d.t === 'U'),
}[t] || (() => los.some((d) => d.t === t)))());

function forsok(cfg, R) {
  const karta = Array.from({ length: RAD }, () => Array(KOL).fill('.'));
  const nh = R.int(...cfg.hinkar);
  const nf = Math.min(R.int(...cfg.farger), 4);
  const farger = R.blanda(FARG).slice(0, nf);
  const kols = R.blanda([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, nh).sort((a, b) => a - b);
  const kulor = [];
  kols.forEach((k, i) => {
    karta[0][k] = String(i + 1);
    const n = R.int(...cfg.kulor);
    let s = '';
    if (cfg.blandat && nf >= 2) { const a = farger[i % nf], b = farger[(i + 1) % nf]; for (let j = 0; j < n; j++) s += j % 2 ? b : a; }
    else { const f = farger[i % nf]; s = f.repeat(n); }
    kulor.push(s);
  });
  if (new Set(kulor.join('')).size < Math.min(nf, nh + (cfg.blandat ? 1 : 0))) return null;
  const tom = () => { for (let i = 0; i < 50; i++) { const k = R.int(0, 7), r = R.int(2, 9); if (karta[r][k] === '.') return [k, r]; } return null; };
  for (let i = R.int(...cfg.stenar); i > 0; i--) { const p = tom(); if (p) karta[p[1]][p[0]] = '#'; }
  if (cfg.fast.includes('sluss')) { const p = tom(); if (p) karta[p[1]][p[0]] = R.val(farger); }
  for (const [namn, tecken] of [['hiss', 'hH'], ['kugg', 'kK'], ['vaxel', 'xX'], ['magnet', 'mn'], ['studsar', 'oo']]) if (cfg.fast.includes(namn)) for (let i = namn === 'studsar' ? 2 : 1; i > 0; i--) { const p = tom(); if (p) karta[p[1]][p[0]] = R.val([...tecken]); }
  if (cfg.fast.includes('tunnel')) {
    const a = tom(); if (!a) return null; karta[a[1]][a[0]] = 't';
    let b = null; for (let i = 0; i < 40 && !b; i++) { const p = tom(); if (p && p[1] > a[1] + 1) b = p; }
    if (!b) return null; karta[b[1]][b[0]] = 'T';
  }
  // lösningen
  const n = R.int(cfg.par[0], cfg.par[1] + 1);
  const delar = [];
  const ledig = (k, r) => karta[r][k] === '.' && !delar.some((d) => d.k === k && d.r === r);
  for (let i = 0; i < n; i++) {
    let t = R.val(cfg.delar);
    if (i === 0 && cfg.ny) t = R.val(cfg.ny);
    if (t === 'r') t = R.val(['r', 'l']);
    if (t === 'x') t = R.val(['x', 'X']);
    if (t === 'm') t = R.val(['m', 'n']);
    if (t === 'S') t = R.val(farger);
    if (t === 'h') t = R.val(['h', 'H']);
    if (t === 'k') t = R.val(['k', 'K']);
    // nära kulornas väg: under en hink eller nära en tidigare del
    let k, r, ok = false;
    for (let j = 0; j < 30 && !ok; j++) {
      if (R() < 0.55) { const bas = delar.length && R() < 0.6 ? R.val(delar) : { k: R.val(kols), r: 0 }; k = bas.k + R.int(-2, 2); r = bas.r + R.int(1, 3); }
      else { k = R.int(0, 7); r = R.int(1, 10); }
      ok = k >= 0 && k < KOL && r >= 1 && r <= 10 && ledig(k, r);
    }
    if (!ok) return null;
    delar.push({ t, k, r });
    // tunneln läggs som ett par: utgången någon annanstans på tavlan, oftast längre ner
    if (t === 'u') {
      let ut = null;
      for (let j = 0; j < 40 && !ut; j++) { const kk = R.int(0, 7), rr = R.int(R() < 0.8 ? Math.min(10, r + 1) : 1, 10); if (ledig(kk, rr)) ut = { t: 'U', k: kk, r: rr }; }
      if (!ut) return null;
      delar.push(ut); i++;
    }
  }
  // kopparna under hela tavlan
  const prov = karta.map((rad) => rad.join(''));
  prov[RAD - 1] = '*'.repeat(KOL);
  const bana0 = { karta: prov, kulor };
  const res0 = korHela(M, bana0, delar);
  if (res0.ute || res0.fast) return null;
  const perKopp = new Map();
  for (const k of res0.kulor) { if (k.koppK == null) return null; if (!perKopp.has(k.koppK)) perKopp.set(k.koppK, new Set()); perKopp.get(k.koppK).add(k.farg); }
  const fargKopp = new Map();
  for (const [kk, set] of perKopp) { if (set.size !== 1) return null; const f = [...set][0]; if (fargKopp.has(f)) return null; fargKopp.set(f, kk); }
  if (fargKopp.size > 4) return null;
  for (const [f, kk] of fargKopp) karta[RAD - 1][kk] = f;
  const bana = { karta: karta.map((rad) => rad.join('')), kulor };
  const klarar = (d) => [0, 0.004, 0.013].every((puff) => korHela(M, bana, d, { puff }).klar);
  if (!klarar(delar)) return null;
  if (korHela(M, bana, []).klar) return null;
  // de fasta delarna ska göra nytta: utan dem får lösningen inte fungera
  const utan = (d) => korHela(M, { ...bana, karta: bana.karta.map((rad, r) => (r === 0 || r === RAD - 1 ? rad : rad.replace(/[hHkKxXmntT]/g, '.'))) }, d).klar;
  if (cfg.behovs && utan(delar)) return null;
  // ta bort delar så länge det går
  let los = [...delar];
  for (let byt = true; byt && los.length > 1;) {
    byt = false;
    for (let i = 0; i < los.length; i++) { const f = los.filter((_, j) => j !== i); if (klarar(f)) { los = f; byt = true; break; } }
  }
  if (cfg.behovs && utan(los)) return null;
  if (los.length < cfg.par[0] || los.length > cfg.par[1]) return null;
  if (cfg.ny && !harNy(los, cfg.ny)) return null;
  // en ensam tunnelhalva gör ingenting: lösningen ska ha hela par
  if (los.filter((d) => d.t === 'u').length !== los.filter((d) => d.t === 'U').length) return null;
  // banan får inte bli för lätt: en enda del någonstans ska inte räcka när par är 3 eller mer (stickprov)
  // lådan: lösningens delar + extra
  const lada = {};
  const tl = (t) => ('RBGY'.includes(t) ? 'S' + t : typAv(t));
  for (const d of los) lada[tl(d.t)] = (lada[tl(d.t)] || 0) + 1;
  for (let i = 0; i < cfg.extra; i++) { let t = R.val(cfg.delar); if (t === 'S') t = R.val(farger); if (t === 'u') continue; lada[tl(t)] = (lada[tl(t)] || 0) + 1; }
  return { karta: bana.karta, kulor, lada, par: los.length, losning: los.map((d) => [d.t, d.k, d.r]) };
}

function gor(id, fro) {
  const dag = String(id).startsWith('d');
  const nr = parseInt(String(id).replace('d', ''), 10);
  let cfg = dag ? DAGENS[nr] : PLAN[nr];
  if (cfg && process.env.LOSSA) cfg = { ...cfg, par: [Math.max(2, cfg.par[0] - 1), cfg.par[1]], stenar: [cfg.stenar[0], Math.min(cfg.stenar[1], 3)] };
  // våning 7–9 med LOSSA: två hinkar, högst tre färger och färre stenar, annars hittas ingen lösning med fasta delar
  if (cfg?.behovs && process.env.LOSSA) cfg = { ...cfg, hinkar: [cfg.hinkar[0], Math.min(2, cfg.hinkar[1])], farger: [2, Math.min(3, cfg.farger[1])], kulor: [2, 3], stenar: [0, 2], par: [3, 4] };
  // LOSSA=2: som ovan men en färg per hink och bara den första sortens fasta del (banorna 113 och 126)
  if (cfg?.behovs && process.env.LOSSA === '2') cfg = { ...cfg, blandat: false, farger: [2, 2], fast: cfg.fast.slice(0, 1) };
  if (!cfg) throw new Error('ingen sådan bana: ' + id);
  const R = rng((fro || 1000) * 7919 + nr * 104729 + (dag ? 55555 : 0));
  const t0 = Date.now();
  for (let i = 1; i <= 40000; i++) {
    const b = forsok(cfg, R);
    if (b) { b.forsok = i; b.ms = Date.now() - t0; return b; }
    if (Date.now() - t0 > 9 * 60e3) break;
  }
  return null;
}

const arg = process.argv[2];
if (arg === 'alla' || arg === 'dagens' || arg === 'banor') {
  fs.mkdirSync(UT, { recursive: true });
  const jobb = [];
  if (arg !== 'dagens') for (let i = 0; i < PLAN.length; i++) jobb.push(String(i));
  if (arg !== 'banor') for (let i = 0; i < DAGENS.length; i++) jobb.push('d' + i);
  const kvar = jobb.filter((j) => !fs.existsSync(path.join(UT, j + '.json')));
  console.log(`${kvar.length} banor att göra (${jobb.length - kvar.length} klara)`);
  let igang = 0, i = 0, klara = 0;
  await new Promise((ok) => {
    const nasta = () => {
      if (i >= kvar.length && igang === 0) return ok();
      while (igang < 18 && i < kvar.length) {
        const j = kvar[i++]; igang++;
        const p = spawn(process.execPath, [fileURLToPath(import.meta.url), j], { stdio: ['ignore', 'pipe', 'inherit'] });
        let ut = ''; p.stdout.on('data', (d) => { ut += d; });
        p.on('close', () => { igang--; klara++; console.log(`[${klara}/${kvar.length}] ${ut.trim().split('\n').pop()}`); nasta(); });
      }
    };
    nasta();
  });
  // js/banor.js
  const las = (j) => { try { return JSON.parse(fs.readFileSync(path.join(UT, j + '.json'), 'utf8')); } catch { return null; } };
  const banor = PLAN.map((_, i) => las(String(i)));
  const dagens = DAGENS.map((_, i) => las('d' + i)).filter(Boolean);
  const saknas = banor.map((b, i) => (b ? null : i)).filter((x) => x != null);
  const rad = (b) => JSON.stringify({ karta: b.karta, kulor: b.kulor, lada: b.lada, par: b.par, losning: b.losning });
  const js = `// Rollbrooks banor – skrivna av tools/generera.mjs (rör inte för hand). Varje lösning är provad i fysiken.\n` +
    `export const BANOR = [\n${banor.map((b) => (b ? '  ' + rad(b) : '  null')).join(',\n')},\n];\n` +
    `export const DAGENS = [\n${dagens.map((b) => '  ' + rad(b)).join(',\n')},\n];\n`;
  fs.writeFileSync(path.join(HAR, '..', 'js', 'banor.js'), js);
  console.log(`js/banor.js: ${banor.filter(Boolean).length} banor, ${dagens.length} dagens` + (saknas.length ? `, SAKNAS: ${saknas.join(', ')}` : ''));
} else if (arg) {
  const b = gor(arg, +process.argv[3] || 0);
  if (b) { fs.mkdirSync(UT, { recursive: true }); fs.writeFileSync(path.join(UT, arg + '.json'), JSON.stringify(b)); console.log(`${arg}: par ${b.par}, ${b.forsok} försök, ${Math.round(b.ms / 1000)} s`); }
  else console.log(`${arg}: MISSLYCKADES`);
}
