// Appikonen, startbilden och Game Center-märkena: ritade från början på 64×64 bildpunkter (en pixelstorlek överallt),
// med ljus uppifrån vänster och sel-out-kontur. tools/ikon.mjs och tools/gc-bilder.mjs förstorar dem ×16 utan utjämning.
import { hjul, stjarna } from '../js/ritning.js';
const N = 64, T = {
  bjork: ['#f6e6c4', '#ead2a0', '#d8b880', '#b8945c'], tra: ['#e8b878', '#c98e52', '#a46a3a', '#7c4a2a', '#56321e'],
  pals: ['#d8a070', '#c08a5c', '#9c6a42', '#7a4e30', '#4a2c1a'], buk: ['#f8dcb0', '#ecc896', '#d4a874', '#b08458'],
  rod: ['#ffb4a0', '#f07c66', '#e8604c', '#c23e3a', '#6e2028'], bla: ['#c8e4ff', '#84b4f0', '#5a90dc', '#3d6cb8', '#203c70'],
  gul: ['#fff6b8', '#f9e078', '#f6d050', '#d8a030', '#80501a'], gron: ['#d4f0a0', '#a8d65a', '#86c04a', '#4c8a36', '#28501f'],
  jarn: ['#f0f4f8', '#c4ccd8', '#9aa4b8', '#6c768c', '#3c4256'], koppar: ['#ffe0b0', '#f8b878', '#f09840', '#c86828', '#6a3018'],
  himmel: ['#c4eaf6', '#a0dcf0', '#7cccea', '#5cb8e0'],
};
// kant = extra bildpunkter runt om (startbilden visar mer himmel och ränna än ikonen)
function duk(kant = 0) {
  const c = document.createElement('canvas'); c.width = c.height = N + 2 * kant; const g = c.getContext('2d'); g.translate(kant, kant);
  const r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  // en form: inne(x, y) säger om punkten hör till formen, ton(x, y) ger färgen; konturen läggs utanför
  const form = (inne, ton, kontur) => { for (let y = -kant; y < N + kant; y++) for (let x = -kant; x < N + kant; x++) {
    if (inne(x, y)) r(x, y, 1, 1, ton(x, y));
    else if (kontur && (inne(x - 1, y) || inne(x + 1, y) || inne(x, y - 1) || inne(x, y + 1))) r(x, y, 1, 1, kontur);
  } };
  const oval = (cx, cy, rx, ry, ramp, kontur = ramp[ramp.length - 1], villkor = () => true) => form(
    (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 0.97 && villkor(x, y),
    (x, y) => { const l = ((x - cx) / rx) * 0.55 + ((y - cy) / ry) * 0.8; return ramp[l < -0.5 ? 0 : l < 0.12 ? 1 : l < 0.62 ? 2 : 3]; }, kontur);
  const kula = (cx, cy, rr, ramp) => {
    form((x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= rr * rr - 1,
      (x, y) => { const l = ((x - cx) * 0.6 + (y - cy) * 0.8) / rr; return ramp[l < -0.35 ? 1 : l < 0.38 ? 2 : 3]; }, ramp[4]);
    const h = Math.max(2, Math.round(rr / 3)), hx = Math.round(cx - rr * 0.52), hy = Math.round(cy - rr * 0.58);
    r(hx, hy, h, h, '#fff8ec'); r(hx + h, hy, 1, h - 1, ramp[0]); r(hx, hy + h, h - 1, 1, ramp[0]);
    r(Math.round(cx + rr * 0.3), Math.round(cy + rr * 0.55), h, 1, ramp[1]);
  };
  return { c, g, r, form, oval, kula };
}
export function ikonBild(kant = 0) {
  const { c, r, form, oval, kula } = duk(kant);
  // himlen i band, ljusast bakom Bram
  form(() => true, (x, y) => { const d = Math.hypot(x - 32, y - 46); return T.himmel[d < 27 ? 0 : d < 36 ? 1 : d < 46 ? 2 : 3]; });
  // Bram: öron, huvud, ögon som följer kulorna, nos och tänder
  for (const ex of [14, 50]) { oval(ex, 39, 6, 6, T.pals); oval(ex, 40, 3, 3, ['#f0b098', '#e09880', '#c87c68', '#b06858'], null); }
  oval(32, 51, 23, 18, T.pals);
  for (const [x, h] of [[27, 2], [30, 3], [33, 4], [36, 2]]) r(x, 34 - h, 2, h + 1, T.pals[2]);
  for (const ex of [20, 38]) { r(ex, 43, 6, 8, '#2a1c1e'); r(ex + 1, 42, 4, 10, '#2a1c1e'); r(ex + 1, 43, 3, 3, '#fff8ec'); r(ex + 4, 48, 1, 2, '#7a6a5c'); }
  r(12, 53, 6, 3, '#e88c74'); r(46, 53, 6, 3, '#e88c74');
  oval(32, 57, 11, 7, T.buk, T.pals[3]);
  form((x, y) => y >= 50 && y <= 54 && Math.abs(x - 31.5) <= 4.5 - (y > 52 ? y - 52 : 0), () => '#3a2420'); r(29, 50, 3, 1, '#9a7a6c');
  r(31, 55, 2, 3, T.buk[3]);
  r(27, 58, 10, 6, T.pals[4]); r(28, 58, 4, 6, '#fff8ec'); r(33, 58, 3, 6, '#f4ecd8'); r(28, 63, 8, 1, '#d8c8ac');
  // rännan tvärs över, med tre kulor på väg ner
  const topp = (x) => Math.round(14 + x * 0.19);
  form((x, y) => y >= topp(x) && y < topp(x) + 8, (x, y) => { const k = y - topp(x); return k === 0 ? T.tra[0] : k < 3 ? T.tra[1] : k === 3 ? T.tra[3] : k < 7 ? T.tra[2] : T.tra[3]; }, T.tra[4]);
  for (const x of [3, 23, 43, 60]) r(x, topp(x) + 5, 2, 1, T.jarn[0]);
  kula(11, topp(11) - 8, 8, T.rod); kula(32, topp(32) - 8, 8, T.bla); kula(53, topp(53) - 8, 8, T.gul);
  return c;
}
// märkenas grund: tavlans björkbrädor i träram med mässingshörn
function mark(rita) {
  const d = duk(), { r } = d;
  for (let i = 0; i < 4; i++) { r(i * 16, 0, 16, 64, T.bjork[i % 2]); r(i * 16 + 15, 0, 1, 64, T.bjork[2]); }
  for (const [x, y, h] of [[6, 9, 12], [11, 30, 14], [21, 40, 9], [26, 8, 10], [38, 47, 9], [42, 14, 12], [53, 9, 10], [57, 36, 15]]) r(x, y, 1, h, T.bjork[2]);
  rita(d);
  for (const [x, y, w, h] of [[0, 0, 64, 4], [0, 60, 64, 4], [0, 0, 4, 64], [60, 0, 4, 64]]) r(x, y, w, h, T.tra[2]);
  r(0, 0, 64, 1, T.tra[0]); r(0, 0, 1, 64, T.tra[0]); r(4, 4, 56, 1, T.tra[4]); r(4, 4, 1, 56, T.tra[4]); r(4, 59, 56, 1, T.tra[1]); r(59, 4, 1, 56, T.tra[1]); r(0, 63, 64, 1, T.tra[4]); r(63, 0, 1, 64, T.tra[4]);
  for (const x of [0, 57]) for (const y of [0, 57]) { r(x, y, 7, 7, T.gul[3]); r(x, y, 7, 1, T.gul[1]); r(x, y, 1, 7, T.gul[1]); r(x + 3, y + 3, 1, 1, T.gul[4]); }
  return d.c;
}
export const MARKEN = {
  hjulhuset: () => mark(({ g, r }) => {
    const h = hjul(1); g.drawImage(h, Math.round(32 - h.width / 2), 17);
    r(4, 50, 56, 10, '#3e9ad0'); r(4, 50, 56, 1, '#a8e4f0'); r(4, 51, 56, 1, '#6cc4e4'); for (const [x, y] of [[8, 55], [22, 57], [35, 54], [48, 56]]) r(x, y, 5, 1, '#6cc4e4');
    const s = stjarna(true); [[14, 9], [32, 6], [50, 9]].forEach(([x, y]) => g.drawImage(s, Math.round(x - s.width / 2), y));
  }),
  dagens10: () => mark(({ r, kula }) => {
    r(12, 12, 40, 43, '#4a2c1a'); r(13, 13, 38, 41, '#fff8ec'); r(13, 52, 38, 2, '#d8c8ac'); r(49, 24, 2, 30, '#ead8bc');
    r(13, 13, 38, 11, T.rod[2]); r(13, 13, 38, 2, T.rod[1]); r(13, 22, 38, 2, T.rod[3]);
    for (const x of [20, 40]) { r(x - 1, 7, 6, 11, T.jarn[4]); r(x, 8, 4, 9, T.jarn[2]); r(x, 8, 2, 9, T.jarn[0]); }
    kula(31, 38, 12, T.bla);
  }),
  mastare10: () => mark(({ form, r, kula }) => {
    const P = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 10.5 : 23; return [31.5 + Math.cos(a) * q, 30 + Math.sin(a) * q]; });
    const inne = (x, y) => { let s = false; for (let i = 0, j = 9; i < 10; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if ((b > y) !== (f > y) && x < ((e - a) * (y - b)) / (f - b) + a) s = !s; } return s; };
    form(inne, (x, y) => { // slipade fasetter: varje udde har en ljus och en mörk sida
      const v = (Math.atan2(y - 30, x - 31.5) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2), del = Math.floor(v / (Math.PI / 5));
      return T.koppar[[2, 2, 3, 3, 3, 2, 2, 1, 1, 0][del]]; }, T.koppar[4]);
    r(25, 21, 4, 4, '#fff8ec'); r(29, 21, 1, 3, T.koppar[0]); r(25, 25, 3, 1, T.koppar[0]);
    kula(14, 49, 7, T.gul); kula(49, 49, 7, T.rod);
  }),
  helakvarnen: () => mark(({ form, oval, r, kula }) => {
    for (const s of [-1, 1]) form((x, y) => { const d = Math.hypot((x - 31.5 - s * 15) / 7, (y - 17) / 7); return d <= 1 && d > 0.5; }, (x, y) => T.gul[y < 14 ? 1 : 3], T.gul[4]);
    oval(31.5, 12, 15, 22, T.gul, T.gul[4], (x, y) => y >= 10);
    form((x, y) => y >= 8 && y < 12 && x >= 15 && x < 49, (x, y) => T.gul[y === 8 ? 0 : x < 36 ? 1 : 3], T.gul[4]);
    form((x, y) => y >= 34 && y < 39 && x >= 29 && x < 35, (x) => T.gul[x < 31 ? 1 : 3], T.gul[4]);
    form((x, y) => y >= 39 && y < 44 && x >= 22 && x < 42, (x, y) => T.tra[y === 39 ? 0 : y < 42 ? 1 : 2], T.tra[4]);
    form((x, y) => Math.abs(x - 31.5) + Math.abs(y - 20.5) <= 5 && Math.min(Math.abs(x - 31.5), Math.abs(y - 20.5)) <= 1.5, () => '#fff8ec', T.gul[3]);
    [T.rod, T.bla, T.gron, T.gul].forEach((f, i) => kula(13 + i * 12, 52, 5, f));
  }),
};
