// Rollbrook – all grafik, ritad i koden med kit.js (window.ARK) i Drömgården-stilen:
// en bildpunkt per spelpixel, ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur, varmt, inga gradienter.
// Varje motiv byggs första gången det behövs och sparas. Inga bildfiler.
const A = () => window.ARK;
const H = (s) => parseInt(s.slice(1), 16);
const cache = new Map();
function gor(nyckel, w, h, rita, kontur = true) {
  let c = cache.get(nyckel);
  if (c) return c;
  const P = A().Pix(w, h);
  rita(P);
  if (kontur) P.kontur();
  c = P.canvas();
  cache.set(nyckel, c);
  return c;
}
const R = {
  tra: [H('#e8b878'), H('#c98e52'), H('#a46a3a'), H('#7c4a2a'), H('#56321e')],
  bjork: [H('#f6e6c4'), H('#ead2a0'), H('#d8b880'), H('#b8945c'), H('#8c6a40')],
  koppar: [H('#f8c090'), H('#e08850'), H('#b86034'), H('#7c3c24')],
  sten: [H('#d8d0c0'), H('#b0a898'), H('#8a8278'), H('#645e58'), H('#443e3c')],
  gummi: [H('#ff9a84'), H('#e8604c'), H('#c23e3a'), H('#8c2636')],
  jarn: [H('#e0e4ec'), H('#b0b8c8'), H('#7c869c'), H('#545c70')],
  vit: [H('#fff8ec'), H('#f4ecd8'), H('#d8c8ac')],
  gul: [H('#fff0a0'), H('#f6d050'), H('#d8a030'), H('#a87020')],
  rod: [H('#ff9a84'), H('#e8604c'), H('#c23e3a'), H('#8c2636')],
  bla: [H('#b8d8ff'), H('#5a90dc'), H('#3d6cb8'), H('#284a88')],
  gron: [H('#a8d65a'), H('#86c04a'), H('#4c8a36'), H('#386c2e')],
  gras: [H('#a8d65a'), H('#86c04a'), H('#67a63e'), H('#4c8a36'), H('#386c2e')],
  vatten: [H('#a8e4f0'), H('#6cc4e4'), H('#3e9ad0'), H('#2a70b0'), H('#1e4c84')],
  rit: [H('#9cc8ec'), H('#5aa0dc'), H('#3f8ccf'), H('#2f6fae'), H('#24528a')],
  pals: [H('#c08a5c'), H('#9c6a42'), H('#7a4e30'), H('#56341e')],
  buk: [H('#ecc896'), H('#d4a874'), H('#b08458')],
  svans: [H('#7a6a5c'), H('#5c4e44'), H('#433a34')],
  tak: [H('#e8705a'), H('#c8503e'), H('#a03a32'), H('#762a2a')],
  lila: [H('#e0b8f0'), H('#a874d0'), H('#7a4ca8'), H('#52307c')],
  salv: [H('#b8d0a8'), H('#9ab88a'), H('#7a9a6c'), H('#5a7a50')],
};
export const KULRAMP = {
  R: [H('#ffb4a0'), H('#e8604c'), H('#c23e3a'), H('#8c2636')],
  B: [H('#c8e4ff'), H('#5a90dc'), H('#3d6cb8'), H('#284a88')],
  G: [H('#d4f0a0'), H('#86c04a'), H('#4c8a36'), H('#386c2e')],
  Y: [H('#fff4b0'), H('#f6d050'), H('#d8a030'), H('#a87020')],
};
const mix = (a, b, t) => A().mix(a, b, t);
const mul = (c, f) => A().mul(c, f);
const hash = (x, y, n = 0) => A().hash(x, y, n);
const MORK = H('#2a1c1e'), HAL = H('#3a2622');
// ett klot med ljus uppe till vänster och skugga nere till höger (platta toner)
function klot(P, cx, cy, rx, ry, ramp) {
  const n = ramp.length;
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const nx = x / (rx + 0.5), ny = y / (ry + 0.5);
    if (nx * nx + ny * ny > 1) continue;
    const d = nx * 0.62 + ny * 0.78;
    const i = d < -0.5 ? 0 : d < 0.1 ? 1 : d < 0.55 ? 2 : 3;
    P.px(cx + x, cy + y, ramp[Math.min(n - 1, i)]);
  }
}
// en tjock linje (planka) i bildpunkter: ljus ovansida, bas, skugga och mörk undersida
function planka(P, x0, y0, x1, y1, ramp, tj = 3, fog = 7) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    P.px(x, y - 1, ramp[0]);
    for (let j = 0; j < tj - 1; j++) P.px(x, y + j, ramp[j && j === tj - 2 ? 2 : 1]);
    P.px(x, y + tj - 1, ramp[3]);
    if (fog && i % fog === (fog >> 1)) P.px(x, y, ramp[2]);
  }
}
// en bräda/låda med ljus över- och vänsterkant och mörk under- och högerkant
function lada(P, x, y, w, h, rp) {
  P.rect(x, y, w, h, rp[1]);
  P.rect(x, y, w, 1, rp[0]); P.rect(x, y, 1, h, rp[0]);
  P.rect(x + w - 1, y + 1, 1, h - 1, rp[2]); P.rect(x, y + h - 1, w, 1, rp[3] ?? rp[2]);
}
const nit = (P, x, y, rp = R.jarn) => { P.px(x, y, rp[0]); P.px(x + 1, y, rp[2]); P.px(x, y + 1, rp[2]); P.px(x + 1, y + 1, rp[3]); };
// gör en yta mörkare (skugga från en bjälke, skuggsidan) utan genomskinlighet
function skugga(P, x, y, w, h, f = 0.82) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = P.get(x + i, y + j); if (c >= 0) P.px(x + i, y + j, mul(c, f)); } }
// pil i 3 vinklar, två bildpunkter tjock: hogt/vanster/ner
function vinkel(P, x, y, dx, dy, c, c2) {
  for (let i = 0; i < 3; i++) {
    if (dx) { P.px(x + dx * i, y - 2 + i, c); P.px(x + dx * i, y + 2 - i, c2); P.px(x - dx + dx * i, y - 2 + i, c); P.px(x - dx + dx * i, y + 2 - i, c2); }
    else { P.px(x - 2 + i, y + dy * i, c); P.px(x + 2 - i, y + dy * i, c2); P.px(x - 2 + i, y - dy + dy * i, c); P.px(x + 2 - i, y - dy + dy * i, c2); }
  }
}
// kugghjul med tänder, ekrar och nav; f vrider det en halv tand
function kugghjul(P, cx, cy, r, f, rp, nav = R.koppar) {
  const n = r > 4 ? 8 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i + (f % 2) / 2) * 2 * Math.PI / n, x = Math.round(cx + Math.cos(a) * (r + 0.6)), y = Math.round(cy + Math.sin(a) * (r + 0.6));
    if (r > 4) P.rect(x - 1, y - 1, 3, 3, Math.sin(a) + Math.cos(a) < 0 ? rp[1] : rp[2]); else P.px(x, y, Math.sin(a) + Math.cos(a) < 0 ? rp[1] : rp[2]);
  }
  klot(P, cx, cy, r - 1, r - 1, rp);
  if (r > 4) { for (let i = 0; i < 4; i++) { const a = (i + (f % 2) / 2) * Math.PI / 2 + 0.78; P.rect(Math.round(cx + Math.cos(a) * (r - 2.6)), Math.round(cy + Math.sin(a) * (r - 2.6)), 1, 1, rp[3]); } }
  P.px(cx, cy, nav[1]); if (r > 3) { P.px(cx - 1, cy, nav[0]); P.px(cx, cy - 1, nav[0]); P.px(cx + 1, cy, nav[2]); P.px(cx, cy + 1, nav[2]); }
}
// slagskuggan av en bild: samma siluett i en varm brun ton (ritas halvgenomskinlig under föremålet)
const slagCache = new WeakMap();
export function slag(c) {
  let s = slagCache.get(c);
  if (!s) {
    s = document.createElement('canvas'); s.width = c.width; s.height = c.height;
    const x = s.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#5a3a20'; x.fillRect(0, 0, s.width, s.height);
    slagCache.set(c, s);
  }
  return s;
}

// ================= kulorna (9×9) =================
// v = vridning 0–3 (kvarts varv): mönstret vrids när kulan rullar (rapporten a2); glansen och ljuset står still
export function kula(f, skal = 'glas', v = 0) {
  return gor(`kula${f}${skal}${v}`, 9, 9, (P) => {
    const q = (x, y, c) => { let dx = x - 4, dy = y - 4; for (let i = 0; i < v; i++) [dx, dy] = [-dy, dx]; P.px(4 + dx, 4 + dy, c); };
    let rp = KULRAMP[f] || KULRAMP.R;
    if (skal === 'mane') rp = rp.map((c, i) => mix(c, H('#f4f0ff'), i === 0 ? 0.3 : 0.38));
    for (let y = 1; y <= 7; y++) { const b = y === 1 || y === 7 ? 2 : 3; for (let x = 4 - b; x <= 4 + b; x++) { const d = (x - 4) * 0.8 + (y - 4); P.px(x, y, d < -2.6 ? mix(rp[1], rp[0], 0.45) : d < 1.6 ? rp[1] : d < 3.6 ? rp[2] : mix(rp[2], rp[3], 0.55)); } }
    const vit = H('#fff8ec');
    if (skal === 'virvel') { q(2, 5, rp[0]); q(3, 4, rp[0]); q(4, 4, rp[0]); q(5, 3, rp[0]); q(6, 2, rp[0]); q(3, 6, rp[3]); }
    if (skal === 'kattoga') { q(4, 2, H('#fff0a0')); q(4, 3, H('#f6d050')); q(4, 4, H('#fff0a0')); q(4, 5, H('#f6d050')); q(4, 6, H('#d8a030')); }
    if (skal === 'prick') { q(5, 3, vit); q(3, 5, vit); q(6, 6, vit); }
    if (skal === 'stjarna') { q(5, 4, vit); q(4, 4, rp[0]); q(6, 4, rp[0]); q(5, 3, rp[0]); q(5, 5, rp[0]); q(2, 6, vit); }
    if (skal === 'rand') for (let x = 1; x <= 7; x++) q(x, 4, rp[0]);
    if (skal === 'bubbla') { q(5, 3, vit); q(6, 4, rp[0]); q(3, 5, rp[0]); q(4, 6, vit); }
    if (skal === 'regnbage') { const rb = [H('#e8604c'), H('#f6d050'), H('#86c04a'), H('#5a90dc'), H('#a874d0')]; for (let x = 2; x <= 6; x++) q(x, 5, rb[x - 2]); }
    if (skal === 'kvarn') { q(5, 5, H('#b0a898')); q(3, 4, H('#8a8278')); q(6, 3, H('#b0a898')); }
    if (skal === 'glas') { P.px(5, 6, rp[0]); P.px(6, 5, rp[0]); q(3, 5, rp[2]); q(5, 3, mix(rp[1], rp[0], 0.45)); }
    if (skal === 'koppar') { for (const [x, y] of [[4, 2], [6, 4], [4, 6], [2, 4]]) q(x, y, H('#e08850')); q(5, 3, H('#b86034')); q(3, 5, H('#b86034')); }
    if (skal === 'jade') { q(2, 4, rp[0]); q(3, 5, rp[0]); q(4, 5, rp[0]); q(5, 4, rp[3]); q(6, 3, rp[3]); q(5, 6, rp[0]); }
    // månadens kula (rapporten s6): en liten symbol per månad
    if (/^man\d+$/.test(skal)) {
      const m = +skal.slice(3), V0 = vit, GU = H('#f6d050'), RO = H('#e8604c'), GR = H('#86c04a'), OR = H('#e08850');
      const MON = [
        [[4, 2, V0], [4, 6, V0], [2, 4, V0], [6, 4, V0], [3, 3, V0], [5, 5, V0], [5, 3, V0], [3, 5, V0]],   // jan snöflinga
        [[3, 3, RO], [5, 3, RO], [3, 4, RO], [4, 4, RO], [5, 4, RO], [4, 5, RO]],                         // feb hjärta
        [[4, 6, GR], [4, 5, GR], [4, 4, GR], [3, 3, GR], [5, 3, GR]],                                     // mar grodd
        [[4, 2, V0], [4, 3, V0], [3, 4, V0], [5, 4, V0], [4, 5, V0]],                                     // apr droppe
        [[4, 4, GU], [4, 3, V0], [3, 4, V0], [5, 4, V0], [4, 5, V0]],                                     // maj blomma
        [[4, 4, GU], [4, 2, GU], [2, 4, GU], [6, 4, GU], [4, 6, GU]],                                     // jun sol
        [[2, 4, V0], [3, 3, V0], [4, 4, V0], [5, 3, V0], [6, 4, V0]],                                     // jul våg
        [[4, 3, V0], [3, 4, V0], [4, 4, GU], [5, 4, V0], [4, 5, V0], [6, 6, V0]],                         // aug glitter
        [[3, 5, OR], [4, 4, OR], [5, 3, OR], [4, 3, OR], [5, 4, OR]],                                     // sep löv
        [[3, 4, OR], [4, 4, OR], [5, 4, OR], [4, 5, OR], [4, 3, GR]],                                     // okt pumpa
        [[3, 3, V0], [2, 4, V0], [3, 5, V0], [4, 6, V0]],                                                 // nov måne
        [[4, 2, GR], [3, 3, GR], [5, 3, GR], [2, 4, GR], [4, 4, GR], [6, 4, GR], [4, 5, OR]],             // dec gran
      ][(m - 1) % 12] || [];
      for (const [x, y, c] of MON) q(x, y, c);
    }
    if (skal === 'komet') { q(5, 3, vit); q(6, 2, H('#fff0a0')); q(4, 4, rp[0]); q(3, 5, rp[0]); q(2, 6, rp[3]); }
    if (skal === 'solsten') { q(4, 4, H('#fff0a0')); q(4, 3, vit); q(3, 4, vit); q(5, 4, vit); q(4, 5, vit); q(6, 6, H('#f6d050')); }
    // klarade banor (balansen 23 dec): ring, rutor, blixt, krona, fisk, not och snigel
    if (skal === 'ring') for (const [x, y] of [[4, 2], [5, 2], [6, 3], [6, 4], [6, 5], [5, 6], [4, 6], [3, 6], [2, 5], [2, 4]]) q(x, y, rp[0]);
    if (skal === 'rutig') for (let y = 2; y <= 6; y++) for (let x = 2; x <= 6; x++) if ((x + y) % 2) q(x, y, y < 4 ? rp[0] : rp[3]);
    if (skal === 'blixt') { const G = H('#f6d050'); q(5, 2, G); q(4, 3, G); q(3, 4, G); q(4, 4, H('#fff0a0')); q(5, 4, G); q(4, 5, G); q(3, 6, G); }
    if (skal === 'krona') { const G = H('#f6d050'); for (const x of [2, 4, 6]) q(x, 3, G); for (let x = 2; x <= 6; x++) { q(x, 4, G); q(x, 5, H('#d8a030')); } q(4, 4, H('#e8604c')); }
    if (skal === 'fisk') { for (const [x, y] of [[3, 3], [4, 3], [2, 4], [3, 4], [4, 4], [3, 5], [4, 5], [5, 4], [6, 3], [6, 5]]) q(x, y, vit); q(3, 4, rp[3]); }
    if (skal === 'not') { for (const [x, y] of [[5, 2], [5, 3], [5, 4], [5, 5], [6, 3], [4, 5], [4, 6], [3, 6], [3, 5]]) q(x, y, vit); }
    if (skal === 'snigel') { const O = H('#e08850'); for (const [x, y] of [[3, 3], [4, 3], [5, 4], [4, 5], [3, 5], [2, 4]]) q(x, y, O); q(4, 4, H('#fff0a0')); for (const x of [3, 4, 5, 6]) q(x, 6, vit); q(6, 5, vit); }
    // glansen: alltid en ljus prick uppe till vänster
    P.px(2, 2, vit); P.px(3, 2, vit); P.px(2, 3, vit); P.px(3, 1, rp[0]); P.px(1, 3, rp[0]);
    P.kontur();
    if (skal === 'guld') for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const c = P.get(x, y); if (c >= 0 && (x === 0 || y === 0 || x === 8 || y === 8 || P.get(x - 1, y) < 0 || P.get(x + 1, y) < 0 || P.get(x, y - 1) < 0 || P.get(x, y + 1) < 0)) P.px(x, y, (x + y) % 3 ? H('#d8a030') : H('#fff0a0')); }
  }, false);
}

// ================= tavlan (björkträ med blyertsprickar) =================
// Sex brädor med lugn ådring på höjden och några kvistar. Överst och till vänster faller ramens skugga.
export function tavla(w, h) {
  return gor(`tavla${w}x${h}`, w, h, (P) => {
    const B = 32, ton = [mix(R.bjork[1], R.bjork[0], 0.55), mix(R.bjork[1], R.bjork[0], 0.2), mix(R.bjork[1], R.bjork[0], 0.4)];
    const adr = mix(R.bjork[1], R.bjork[2], 0.45);
    for (let b = 0; b * B < w; b++) {
      const x0 = b * B, bas = ton[b % 3];
      P.rect(x0, 0, B, h, bas);
      // ådring: långa, svagt böjda streck
      for (let i = 0; i < 4; i++) {
        const ax = x0 + 4 + i * 7 + Math.floor(hash(b, i, 1) * 4);
        let y = Math.floor(hash(b, i, 2) * 40) - 20;
        while (y < h) { const len = 26 + Math.floor(hash(i, y, b) * 50), sv = hash(y, i, b) < 0.5 ? 1 : -1; for (let j = 0; j < len; j++) P.px(Math.min(x0 + B - 2, ax + (j > len * 0.3 && j < len * 0.7 ? sv : 0)), y + j, adr); y += len + 14 + Math.floor(hash(y, b, 5) * 40); }
      }
      // kvistar
      for (let i = 0; i < 2; i++) { const kx = x0 + 8 + Math.floor(hash(b, i, 8) * 16), ky = 20 + Math.floor(hash(i, b, 9) * (h - 60)); P.ellips(kx, ky, 2, 3, adr); P.ellips(kx, ky, 1, 2, R.bjork[2]); P.px(kx, ky, R.bjork[3]); }
      // fog med ljus kant, och en spikad skarv
      P.rect(x0, 0, 1, h, R.bjork[3]); P.rect(x0 + 1, 0, 1, h, R.bjork[0]);
      const sy = 40 + Math.floor(hash(b, 3, 4) * (h - 90));
      P.rect(x0 + 1, sy, B - 1, 1, R.bjork[3]); P.rect(x0 + 1, sy + 1, B - 1, 1, R.bjork[0]);
      for (const nx of [4, B - 4]) for (const ny of [sy - 4, sy + 5]) { P.px(x0 + nx, ny, R.bjork[4]); P.px(x0 + nx, ny - 1, R.bjork[3]); }
    }
    skugga(P, 0, 0, w, 3, 0.84); skugga(P, 0, 3, 2, h - 3, 0.88);
  }, false);
}
// ramen runt tavlan: ek med geringar, ljus överkant och mässingshörn
export function tavelram(w, h) {
  return gor(`tram${w}x${h}`, w, h, (P) => {
    const t = R.tra;
    P.rect(0, 0, w, 6, t[2]); P.rect(0, h - 6, w, 6, t[2]); P.rect(0, 0, 6, h, t[2]); P.rect(w - 6, 0, 6, h, t[2]);
    P.rect(1, 1, w - 2, 1, t[0]); P.rect(1, 2, w - 2, 1, t[1]); P.rect(1, 1, 1, h - 2, t[0]); P.rect(2, 2, 1, h - 4, t[1]);
    P.rect(2, h - 3, w - 3, 2, t[3]); P.rect(w - 3, 2, 2, h - 3, t[3]);
    for (let x = 14; x < w - 14; x += 19) { P.rect(x, 3, 7, 1, t[3]); P.rect(x + 5, h - 5, 8, 1, t[1]); }
    for (let y = 14; y < h - 14; y += 23) { P.rect(3, y, 1, 9, t[3]); P.rect(w - 5, y + 6, 1, 8, t[1]); }
    P.ram(5, 5, w - 10, h - 10, t[4]); P.ram(0, 0, w, h, mix(t[4], MORK, 0.5));
    for (const [hx, hy] of [[0, 0], [w - 9, 0], [0, h - 9], [w - 9, h - 9]]) {
      const v = hx === 0, u = hy === 0;
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) {
        const a = v ? i : 8 - i, b = u ? j : 8 - j;
        if (a > 4 && b > 4) continue;
        P.px(hx + i, hy + j, a === 0 || b === 0 || (a > 7 && b < 5) || (b > 7 && a < 5) || (a === 4 && b >= 4) || (b === 4 && a >= 4) ? R.gul[3] : i + j < 7 ? R.gul[1] : R.gul[2]);
      }
      P.px(hx + 2 + (v ? 0 : 4), hy + 2 + (u ? 0 : 4), R.gul[0]);
    }
  }, false);
}

// ================= delarna (24×24, eller n×24 för långa rännor) =================
export function ranna(n, hoger, spoke = false) {
  return gor(`ranna${n}${hoger}${spoke}`, n * 24 + 2, 28, (P) => {
    const len = n * 24, hog = n === 1 ? 5 : 3, lag = n === 1 ? 17 : 21;
    const y0 = hoger ? hog : lag, y1 = hoger ? lag : hog, vid = (x) => Math.round(y0 + 1 + (y1 - y0) * (x - 1) / (len - 1));
    const rp = spoke ? R.rit : R.tra, jp = spoke ? R.rit : R.jarn;
    // stolparna med snedsträva och fotplatta
    for (let i = 0; i < n; i++) {
      const x = i * 24 + 12, y = vid(x) + 4;
      P.rect(x, y, 3, 25 - y, rp[2]); P.rect(x, y, 1, 25 - y, rp[1]); P.rect(x + 2, y, 1, 25 - y, rp[3]);
      if (y < 20) { P.linje(x + (hoger ? -5 : 7), vid(x + (hoger ? -5 : 7)) + 4, x + (hoger ? -1 : 3), y + 5, rp[3]); P.linje(x + (hoger ? -4 : 6), vid(x + (hoger ? -4 : 6)) + 4, x + (hoger ? 0 : 2), y + 5, rp[2]); }
      P.rect(x - 1, 24, 5, 1, jp[1]); P.rect(x - 1, 25, 5, 1, jp[3]);
    }
    // bakre kanten sticker upp bakom kulan, sedan rännans framsida
    for (let x = 1; x <= len; x++) {
      const y = vid(x);
      P.px(x, y - 3, rp[2]); P.px(x, y - 2, rp[3]);
      P.px(x, y - 1, rp[0]); P.px(x, y, rp[1]); P.px(x, y + 1, x % 9 < 3 ? rp[2] : rp[1]); P.px(x, y + 2, rp[2]); P.px(x, y + 3, rp[3]);
    }
    // järnbeslag i ändarna och vid stolparna
    for (const bx of [2, len - 3]) for (let j = 0; j < 2; j++) { const y = vid(bx + j); P.px(bx + j, y - 1, jp[0]); P.rect(bx + j, y, 1, 3, jp[1 + j]); P.px(bx + j, y + 3, jp[3]); }
    for (let i = 0; i < n; i++) { const x = i * 24 + 13; P.px(x, vid(x) + 1, jp[0]); P.px(x + 1, vid(x) + 1, jp[3]); }
  });
}
export function tratt(spoke = false) {
  return gor(`tratt${spoke}`, 26, 28, (P) => {
    const rp = spoke ? R.rit : R.koppar, inre = spoke ? R.rit[3] : mix(R.koppar[3], MORK, 0.25);
    // insidan (bakre väggen) syns mellan kopparsidorna
    for (let y = 1; y <= 16; y++) { const q = (y - 2) / 14, a = Math.round(1 + Math.max(0, q) * 6), b = 25 - a; P.rect(a, y, b - a + 1, 1, y < 4 ? inre : mix(inre, rp[2], 0.28)); }
    for (let y = 4; y < 15; y++) { const a = Math.round(1 + (y - 2) / 14 * 6); P.px(a + 5, y, mix(inre, rp[2], 0.6)); }
    planka(P, 1, 2, 7, 16, rp, 3, 0); planka(P, 24, 2, 18, 16, rp, 3, 0);
    for (let y = 2; y <= 16; y++) { const a = Math.round(1 + (y - 2) / 14 * 6); P.px(a, y, rp[0]); P.px(a + 1, y, rp[1]); P.px(a + 2, y, rp[2]); P.px(25 - a, y, rp[3]); P.px(24 - a, y, rp[2]); P.px(23 - a, y, rp[1]); }
    // kragen upptill, pipen och nitarna
    P.rect(0, 1, 4, 2, rp[0]); P.rect(0, 3, 3, 1, rp[2]); P.rect(22, 1, 4, 2, rp[1]); P.rect(23, 3, 3, 1, rp[3]);
    P.rect(7, 17, 3, 5, rp[1]); P.px(7, 17, rp[0]); P.rect(9, 17, 1, 5, rp[2]); P.rect(16, 17, 3, 5, rp[2]); P.rect(18, 17, 1, 5, rp[3]);
    P.rect(10, 17, 6, 5, inre); P.rect(6, 21, 5, 1, rp[0]); P.rect(6, 22, 5, 1, rp[2]); P.rect(15, 21, 5, 1, rp[1]); P.rect(15, 22, 5, 1, rp[3]);
    P.px(4, 7, rp[3]); P.px(6, 12, rp[3]); P.px(21, 7, rp[0]); P.px(19, 12, rp[0]);
  });
}
export function studs(spoke = false, tryck = 0) {
  return gor(`studs${spoke}${tryck}`, 26, 28, (P) => {
    const rp = spoke ? R.rit : R.gummi, jp = spoke ? R.rit : R.jarn;
    P.rect(12, 18, 3, 7, jp[2]); P.rect(12, 18, 1, 7, jp[1]); P.rect(9, 24, 9, 1, jp[1]); P.rect(9, 25, 9, 1, jp[3]);
    klot(P, 13, 13, 6 + tryck, 6 - tryck, rp);
    // vit ring och en kupol i mitten, som en flippersstuds
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const q = x * x + y * y; if (q > 9 && q <= 18) P.px(13 + x, 13 + y, x + y < 1 ? R.vit[0] : R.vit[2]); }
    klot(P, 13, 13, 2, 2, [rp[0], rp[1], rp[2], rp[3]]);
    P.px(9, 9, rp[0]); P.px(10, 8, R.vit[0]); P.px(12, 12, R.vit[0]);
  });
}
export function vaxel(hoger, spoke = false) {
  return gor(`vaxel${hoger}${spoke}`, 26, 28, (P) => {
    const rp = spoke ? R.rit : R.tra, jp = spoke ? R.rit : R.jarn;
    const a = hoger ? 0.46 : -0.46, cx = 13, cy = 14, hl = 9.5;
    // stativet
    P.rect(12, 16, 3, 9, jp[2]); P.rect(12, 16, 1, 9, jp[1]); P.rect(9, 24, 9, 1, jp[1]); P.rect(9, 25, 9, 1, jp[3]);
    planka(P, cx - Math.cos(a) * hl, cy - Math.sin(a) * hl, cx + Math.cos(a) * hl, cy + Math.sin(a) * hl, rp, 4);
    for (const s of [-1, 1]) { const x = Math.round(cx + s * Math.cos(a) * hl), y = Math.round(cy + s * Math.sin(a) * hl); P.rect(x - (s > 0 ? 1 : 0), y - 1, 2, 4, R.gul[1]); P.rect(x - (s > 0 ? 1 : 0), y + 2, 2, 1, R.gul[2]); }
    klot(P, cx, cy + 1, 2, 2, jp); P.px(cx, cy + 1, jp[3]);
    // pilskylten som visar åt vilket håll nästa kula går
    const px = hoger ? 15 : 3; P.rect(px, 1, 8, 7, R.gul[1]); P.rect(px, 1, 8, 1, R.gul[0]); P.rect(px, 7, 8, 1, R.gul[2]);
    const d = hoger ? 1 : -1, mx = px + (hoger ? 1 : 6); P.rect(hoger ? px + 1 : px + 3, 4, 4, 1, HAL); for (let i = 0; i < 3; i++) { P.px(mx + d * (3 + i), 2 + i, HAL); P.px(mx + d * (3 + i), 6 - i, HAL); }
  });
}
export function magnet(hoger, spoke = false) {
  return gor(`magnet${hoger}${spoke}`, 26, 28, (P) => {
    const jp = spoke ? R.rit : R.jarn, rp = spoke ? R.rit : R.rod;
    // hästskomagneten under banan
    for (const x of [6, 17]) { P.rect(x, 20, 4, 4, rp[1]); P.rect(x, 20, 1, 4, rp[0]); P.rect(x + 3, 20, 1, 4, rp[3]); P.rect(x, 19, 4, 1, jp[0]); }
    P.rect(7, 23, 13, 3, rp[1]); P.rect(8, 25, 11, 1, rp[3]); P.rect(10, 23, 7, 1, rp[0]); P.rect(10, 22, 7, 1, HAL);
    // bandet med rullar
    P.rect(1, 17, 25, 1, jp[0]); P.rect(1, 18, 25, 2, jp[1]); P.rect(1, 20, 25, 1, jp[3]);
    for (let x = 3; x < 25; x += 5) { P.rect(x, 18, 2, 2, jp[3]); P.px(x, 18, jp[2]); }
    P.rect(1, 14, 2, 3, jp[2]); P.rect(24, 14, 2, 3, jp[2]); P.px(1, 14, jp[0]); P.px(24, 14, jp[0]);
    const d = hoger ? 1 : -1;
    for (const bx of [6, 12, 18]) vinkel(P, bx + (hoger ? 0 : 2), 9, d, 0, R.gul[0], R.gul[1]);
  });
}
export function sluss(f, spoke = false) {
  return gor(`sluss${f}${spoke}`, 26, 28, (P) => {
    const rp = spoke ? R.rit : KULRAMP[f], jp = spoke ? R.rit : R.jarn;
    // stolparna med en glaslampa i slussens färg
    for (const [x, y, h] of [[1, 7, 13], [22, 10, 16]]) { P.rect(x, y, 3, h, jp[1]); P.rect(x, y, 1, h, jp[0]); P.rect(x + 2, y, 1, h, jp[3]); klot(P, x + 1, y - 2, 2, 2, rp); P.px(x, y - 3, R.vit[0]); }
    // gallret: en färgad stång med hål som kulor i rätt färg faller igenom
    for (let x = 2; x <= 24; x++) {
      const y = Math.round(10 + 7 * (x - 1) / 24), hal = x > 4 && x < 22 && (x - 5) % 4 > 1;
      P.px(x, y - 1, rp[0]); P.px(x, y, rp[1]); P.px(x, y + 1, hal ? HAL : rp[1]); P.px(x, y + 2, hal ? mix(rp[3], HAL, 0.6) : rp[2]); P.px(x, y + 3, rp[3]);
    }
  });
}
// kulhissen (våning 4): två stolpar, linan och en kopparskopa nere i rutan; pilen visar var kulan kommer ut
export function hiss(hoger, spoke = false) {
  return gor(`hiss${hoger}${spoke}`, 26, 28, (P) => {
    const rp = spoke ? R.rit : R.tra, mp = spoke ? R.rit : R.koppar, jp = spoke ? R.rit : R.jarn;
    P.rect(6, 1, 14, 21, spoke ? R.rit[4] : mix(R.tra[4], MORK, 0.3));
    for (const x of [3, 20]) { P.rect(x, 0, 3, 25, rp[1]); P.rect(x, 0, 1, 25, rp[0]); P.rect(x + 2, 0, 1, 25, rp[3]); P.px(x + 1, 4, jp[3]); P.px(x + 1, 20, jp[3]); }
    P.rect(3, 24, 20, 2, rp[2]); P.rect(3, 24, 20, 1, rp[0]); P.rect(3, 26, 20, 1, rp[3]);
    // kedjan
    for (let y = 0; y < 15; y++) P.px(13, y, y % 2 ? jp[0] : jp[2]);
    // skopan
    P.rect(7, 14, 12, 1, mp[0]); P.rect(7, 15, 12, 2, mp[1]); P.rect(8, 17, 10, 4, mp[2]); P.rect(8, 17, 2, 4, mp[1]); P.rect(9, 21, 8, 1, mp[3]); P.rect(16, 15, 2, 6, mp[3]);
    nit(P, 12, 17, mp);
    // pilen åt sidan kulan släpps
    vinkel(P, hoger ? 14 : 12, 7, hoger ? 1 : -1, 0, R.gul[0], R.gul[1]);
  });
}
// hissens schakt upp till raden där kulan släpps (h = höjden), med en avsats åt utgångens håll
export function schakt(h, hoger) {
  return gor(`schakt${h}${hoger}`, 34, h, (P) => {
    const rp = R.tra, x0 = 4;
    P.rect(x0 + 5, 3, 14, h - 3, mix(R.bjork[2], R.bjork[3], 0.35));
    for (let y = 12; y < h; y += 12) { P.rect(x0 + 5, y, 14, 1, R.tra[3]); P.rect(x0 + 5, y - 1, 14, 1, R.tra[2]); }
    for (const x of [x0 + 2, x0 + 19]) { P.rect(x, 2, 3, h, rp[1]); P.rect(x, 2, 1, h, rp[0]); P.rect(x + 2, 2, 1, h, rp[3]); }
    for (let y = 4; y < h; y++) P.px(x0 + 12, y, y % 2 ? R.jarn[1] : R.jarn[3]);
    P.rect(x0 + 1, 1, 22, 3, rp[2]); P.rect(x0 + 1, 1, 22, 1, rp[0]); klot(P, x0 + 12, 4, 3, 3, R.jarn); P.px(x0 + 12, 4, R.jarn[3]);
    const ax = hoger ? x0 + 20 : 1; P.rect(ax, 10, 9, 1, rp[0]); P.rect(ax, 11, 9, 1, rp[1]); P.rect(ax, 12, 9, 1, rp[3]);
  });
}
// tunnelmynningen: ett rör med nitad krans; ringen i mitten har parets färg och pilen visar in eller ut
function mynning(P, cx, cy, rp, f, ut) {
  P.ellips(cx, cy, 9, 9, rp[2]);
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const q = x * x + y * y; if (q <= 85 && q > 49) P.px(cx + x, cy + y, x + y < -6 ? rp[0] : x + y < 3 ? rp[1] : x + y < 9 ? rp[2] : rp[3]); }
  P.ellips(cx, cy, 7, 7, f[1]); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, x = Math.cos(a) * 7, y = Math.sin(a) * 7; P.px(Math.round(cx + x), Math.round(cy + y), x + y < -3 ? f[0] : x + y < 5 ? f[1] : f[2]); }
  P.ellips(cx, cy, 5, 5, MORK); P.ellips(cx + 1, cy + 1, 4, 4, H('#4a3430')); P.ellips(cx, cy + (ut ? -1 : 1), 3, 3, MORK);
  for (const [x, y] of [[-6, -6], [5, -6], [-6, 5], [5, 5]]) { P.px(cx + x, cy + y, rp[0]); P.px(cx + x + 1, cy + y + 1, rp[3]); }
  // pilen: ner i hålet (in) eller upp ur det (ut)
  const d = ut ? -1 : 1; P.rect(cx, cy - 2, 1, 5, R.vit[0]); for (let i = 1; i < 3; i++) { P.px(cx - i, cy + d * (2 - i), R.vit[0]); P.px(cx + i, cy + d * (2 - i), R.vit[0]); }
}
const TFARG = [R.gul, R.rod, R.bla, R.gron];
export function deltunnel(ut, nr, spoke = false) {
  return gor(`deltunnel${ut}${nr}${spoke}`, 26, 28, (P) => mynning(P, 13, 13, spoke ? R.rit : R.koppar, nr < 0 ? R.sten : TFARG[nr % 4], ut));
}
export function tunnel(ut, nr) {
  return gor(`tunnel${ut}${nr}`, 24, 24, (P) => {
    // kartans fasta tunnlar sitter i en stenram, så att de skiljer sig från spelarens kopparrör
    stenblock(P, 0, 0, 24, 24, nr + (ut ? 3 : 0), 2); mynning(P, 12, 12, R.jarn, TFARG[nr % 4], ut);
  });
}
// kugghjulsrännan (våning 6): en planka som vrids runt ett kugghjul. lage −3…3 = vinkeln i sju steg
export function kuggRanna(lage, spoke = false, f = 0) {
  return gor(`kugg${lage}${spoke}${f % 2}`, 26, 28, (P) => {
    const rp = spoke ? R.rit : R.tra, a = 0.46 * lage / 3, cx = 13, cy = 14, hl = 10.5, jp = spoke ? R.rit : R.jarn;
    P.rect(12, 20, 3, 5, jp[2]); P.rect(9, 24, 9, 1, jp[1]); P.rect(9, 25, 9, 1, jp[3]);
    kugghjul(P, cx, cy + 1, 7, f, jp);
    planka(P, cx - Math.cos(a) * hl, cy - Math.sin(a) * hl, cx + Math.cos(a) * hl, cy + Math.sin(a) * hl, rp, 4);
    klot(P, cx, cy + 1, 2, 2, spoke ? R.rit : R.koppar); P.px(cx - 1, cy, R.vit[0]);
  });
}
// varma stenblock i förband, med ljus överkant och mossa
const STV = [H('#dcd0b8'), H('#beb098'), H('#9c8e7a'), H('#74675a'), H('#54484a')];
function stenblock(P, x0, y0, w, h, fro, kant = 1) {
  P.rect(x0, y0, w, h, STV[3]);
  const rh = 8;
  for (let r = 0; r * rh < h; r++) {
    let x = r % 2 ? -5 : 0;
    while (x < w) {
      const bw = 8 + Math.floor(hash(x, r, fro) * 3) * 2, a = Math.max(0, x) + (x > 0 ? 1 : kant), b = Math.min(w - (x + bw >= w ? kant : 0), x + bw), ton = hash(r, x, fro + 5);
      const c = ton < 0.25 ? mix(STV[1], STV[2], 0.5) : ton > 0.8 ? mix(STV[1], STV[0], 0.5) : STV[1], y = r * rh + 1, bh = Math.min(rh - 1, h - y - (y + rh > h ? kant : 0));
      if (b - a > 1) { P.rect(x0 + a, y0 + y, b - a, bh, c); P.rect(x0 + a, y0 + y, b - a, 1, STV[0]); P.rect(x0 + a, y0 + y + bh - 1, b - a, 1, STV[2]); P.rect(x0 + b - 1, y0 + y + 1, 1, bh - 1, STV[2]); if (ton > 0.5) P.px(x0 + a + 2, y0 + y + 3, STV[2]); }
      x += bw;
    }
  }
}
export function sten(v = 0) {
  return gor('sten' + (v % 4), 24, 24, (P) => {
    stenblock(P, 0, 0, 24, 24, (v % 4) * 7 + 1, 1);
    P.ram(0, 0, 24, 24, STV[4]);
    // mossa på ovansidan
    for (let x = 1; x < 23; x++) { const m = Math.floor(hash(x >> 1, v % 4, 3) * 4); for (let y = 0; y < m; y++) P.px(x, 1 + y, y === 0 ? R.gras[1] : y === m - 1 ? R.gras[3] : R.gras[2]); }
  }, false);
}
export function hink() {
  return gor('hink', 24, 21, (P) => {
    // en trätratt med järnband; kulorna ligger i öppningen upptill (framkanten ritas över dem, hinkFram)
    P.rect(1, 0, 22, 8, R.tra[4]); P.rect(2, 1, 20, 6, mix(R.tra[4], MORK, 0.5)); P.rect(1, 0, 22, 1, R.tra[2]);
    hinkKropp(P);
    P.rect(8, 16, 8, 1, R.jarn[0]); P.rect(8, 17, 8, 2, R.jarn[1]); P.rect(14, 17, 2, 2, R.jarn[3]); P.rect(10, 19, 4, 1, MORK);
  });
}
function hinkKropp(P) {
  for (let y = 7; y < 16; y++) { const b = Math.round(11 - Math.max(0, y - 9) * 1.05), w = b * 2; P.rect(12 - b, y, w, 1, R.tra[1]); P.rect(12 - b, y, 2, 1, R.tra[0]); P.rect(12 + b - 3, y, 3, 1, R.tra[2]); P.px(12 + b - 1, y, R.tra[3]); for (const fx of [8, 13, 17]) if (fx < 12 + b - 1 && fx > 12 - b) P.px(fx, y, R.tra[2]); }
  P.rect(1, 7, 22, 1, R.tra[0]); P.rect(1, 9, 22, 1, R.jarn[1]); P.rect(1, 10, 22, 1, R.jarn[3]); P.px(3, 9, R.jarn[0]); P.px(20, 9, R.jarn[0]);
}
export const hinkFram = () => gor('hinkfram', 24, 21, (P) => { hinkKropp(P); });
export function kopp(f) {
  return gor(`kopp${f}`, 24, 20, (P) => {
    const rp = KULRAMP[f], in_ = mix(rp[3], MORK, 0.35);
    // en målad träspann: mörk insida, stavar i kulans färg och två järnband
    P.rect(5, 2, 14, 13, in_); P.rect(5, 2, 14, 3, mix(in_, MORK, 0.4)); P.rect(5, 13, 14, 2, mix(rp[3], rp[2], 0.4));
    P.rect(1, 1, 4, 18, rp[1]); P.rect(1, 1, 1, 18, rp[0]); P.rect(2, 1, 1, 18, mix(rp[0], rp[1], 0.5)); P.rect(4, 2, 1, 14, rp[2]);
    P.rect(19, 1, 4, 18, rp[1]); P.rect(21, 1, 2, 18, rp[2]); P.rect(22, 1, 1, 18, rp[3]);
    P.rect(1, 15, 22, 4, rp[1]); P.rect(5, 15, 14, 1, rp[0]); P.rect(20, 15, 3, 4, rp[2]); P.rect(1, 18, 22, 1, rp[3]);
    for (const x of [7, 12, 17]) P.rect(x, 16, 1, 2, rp[2]);
    P.rect(1, 1, 4, 1, R.vit[0]); P.rect(19, 1, 4, 1, rp[0]);
    for (const x of [1, 19]) { P.rect(x, 5, 4, 1, R.jarn[0]); P.rect(x, 6, 4, 1, R.jarn[2]); P.rect(x, 12, 4, 1, R.jarn[1]); P.rect(x, 13, 4, 1, R.jarn[3]); }
  });
}
// stjärnor (11×11)
// full: true = gul, false = tom, 'm' = mästarstjärnan (koppar och guld, rapporten s4)
export function stjarna(full) {
  return gor(`stj${full}`, 11, 11, (P) => {
    const rp = full === 'm' ? [H('#ffe0a0'), H('#f0a040'), H('#c86a28'), H('#8c3c18')] : full ? R.gul : [H('#d8c8ac'), H('#c0ac90'), H('#a08c74'), H('#806c5a')];
    const form = ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.'];
    form.forEach((rad, y) => [...rad].forEach((c, x) => { if (c === '#') { const d = (x - 4) * 0.7 + (y - 4); P.px(x + 1, y + 1, d < -1.4 ? rp[0] : d < 1.8 ? rp[1] : rp[2]); } }));
    if (full) { P.px(5, 4, R.vit[0]); P.px(4, 5, R.vit[0]); }
    if (full === 'm') P.px(5, 6, rp[3]);
  });
}

// ================= Bram, bävern (28×32) =================
// lage: 'sta' · 'glad' (armarna upp) · 'peka' · 'tanka'; f: blinkning/gungning
export function bram(lage = 'sta', f = 0) {
  return gor(`bram${lage}${f}`, 28, 32, (P) => {
    const upp = f % 2, by = lage === 'glad' ? 0 : 1, pa = R.pals, M = MORK;
    // svansen: platt paddel med rutmönster
    P.ellips(22, 24, 4, 6, R.svans[1]); P.ellips(21, 23, 2, 4, R.svans[0]);
    for (let y = 18; y < 31; y++) for (let x = 18; x < 27; x++) if (P.get(x, y) >= 0 && ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0)) P.px(x, y, R.svans[2]);
    // kroppen och magen
    klot(P, 12, 21 + by, 7, 8, pa);
    P.ellips(12, 23 + by, 4, 5, R.buk[1]); P.ellips(11, 22 + by, 3, 4, R.buk[0]);
    // snickarbältet med hammare
    P.rect(5, 24 + by, 15, 2, R.tra[3]); P.rect(5, 24 + by, 15, 1, R.tra[2]); P.rect(11, 24 + by, 3, 2, R.gul[1]); P.px(13, 25 + by, R.gul[2]);
    P.rect(16, 25 + by, 3, 3, R.tra[2]); P.px(16, 25 + by, R.tra[0]);
    // fötterna
    for (const x of [5, 14]) { P.rect(x, 28, 6, 3, pa[3]); P.rect(x, 28, 5, 1, pa[2]); P.px(x + 1, 30, M); P.px(x + 3, 30, M); }
    // öronen
    for (const [x, a] of [[5, 1], [19, 2]]) { P.ellips(x, 4 + by, 2, 2, pa[a]); P.px(x, 4 + by, H('#f0a890')); P.px(x, 5 + by, H('#d88874')); }
    // huvudet: brett, med ljus nos och kinder
    klot(P, 12, 9 + by, 8, 6, pa);
    P.rect(8, 3 + by, 5, 1, pa[0]); P.px(11, 2 + by, pa[1]); P.px(13, 2 + by, pa[1]);
    P.ellips(12, 12 + by, 5, 3, R.buk[0]); P.rect(9, 14 + by, 8, 1, R.buk[1]); P.rect(16, 11 + by, 1, 3, R.buk[1]);
    // ögonen (blinkar på f = 3)
    if (f === 3) { P.rect(7, 9 + by, 3, 1, M); P.rect(15, 9 + by, 3, 1, M); }
    else if (lage === 'glad') { for (const x of [7, 15]) { P.px(x, 9 + by, M); P.px(x + 1, 8 + by, M); P.px(x + 2, 9 + by, M); } }
    else for (const x of [7, 15]) { P.rect(x, 7 + by, 2, 3, M); P.px(x, 7 + by, R.vit[0]); }
    P.rect(6, 11 + by, 2, 1, H('#f09888')); P.rect(17, 11 + by, 2, 1, H('#f09888'));
    // nosen, munnen och framtänderna
    P.rect(11, 10 + by, 3, 2, HAL); P.px(11, 10 + by, H('#8a6a60'));
    P.px(9, 13 + by, pa[2]); P.px(15, 13 + by, pa[2]); P.rect(10, 13 + by, 5, 1, pa[3]);
    P.rect(11, 14 + by, 3, 3, R.vit[0]); P.rect(12, 14 + by, 1, 3, R.vit[2]);
    // blyertspennan bakom örat
    P.linje(19, 3 + by, 24, 1 + by, R.gul[1]); P.linje(19, 4 + by, 24, 2 + by, R.gul[2]); P.rect(25, 1 + by, 1, 1, R.rod[0]); P.px(25, 2 + by, R.rod[2]); P.px(18, 4 + by, R.buk[0]); P.px(17, 4 + by, HAL);
    // armarna och ritningen
    const arm = (x, y, w, h, hand) => { P.rect(x, y, w, h, pa[1]); P.rect(x, y, 1, h, pa[0]); P.rect(x + w - 1, y, 1, h, pa[2]); if (hand) P.rect(x, hand, w, 2, pa[0]); };
    if (lage === 'glad') { arm(2, 11 + upp, 3, 9, 11 + upp); arm(20, 11 + upp, 3, 9, 11 + upp); }
    else if (lage === 'peka') {
      P.rect(18, 17, 6, 3, pa[1]); P.rect(18, 17, 6, 1, pa[0]); P.rect(18, 19, 6, 1, pa[2]); P.rect(24, 17, 2, 1, pa[0]); P.px(24, 18, pa[1]);
      P.rect(2, 16, 5, 8, R.rit[2]); P.rect(2, 16, 5, 1, R.rit[0]); P.rect(6, 17, 1, 7, R.rit[3]); P.px(3, 19, R.rit[0]); P.px(4, 20, R.rit[0]); P.px(5, 19, R.rit[0]); P.rect(6, 19, 3, 3, pa[1]); P.px(6, 19, pa[0]);
    } else {
      // håller en hoprullad ritning
      P.rect(4, 18, 17, 5, R.rit[2]); P.rect(4, 18, 17, 1, R.rit[0]); P.rect(4, 22, 17, 1, R.rit[4]); P.rect(4, 19, 1, 3, R.vit[0]); P.rect(20, 19, 1, 3, R.rit[3]);
      for (let x = 10; x < 16; x += 2) P.px(x, 20, R.rit[0]);
      for (const [x, a] of [[6, 1], [16, 1]]) { P.rect(x, 18, 3, 4, pa[a]); P.rect(x, 18, 3, 1, pa[0]); P.rect(x + 2, 19, 1, 3, pa[2]); }
      if (lage === 'tanka') { P.rect(8, 15 + by, 3, 3, pa[0]); }
    }
  });
}

// ================= kvarnen (startskärmen) =================
// vattenhjulet: 8 bilder i en sömlös åttondel (8 ekrar, 16 skovlar), 50×50
export function hjul(f, guld = false) {
  return gor(`hjul${f}${guld}`, 50, 50, (P) => {
    const rp = guld ? R.gul : R.tra, cx = 24.5, cy = 24.5, a0 = (f / 8) * (Math.PI / 4), mo = rp[4] ?? rp[3];
    const pt = (a, r) => [Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)];
    // skovlarna: korta brädor som sticker ut över fälgen
    for (let i = 0; i < 16; i++) { const a = a0 + i * Math.PI / 8, [x0, y0] = pt(a, 17), [x1, y1] = pt(a, 23), l = Math.cos(a) + Math.sin(a) < 0; P.linje(x0, y0, x1, y1, l ? rp[0] : rp[1]); P.linje(x0 + 1, y0, x1 + 1, y1, l ? rp[1] : rp[2]); P.linje(x0, y0 + 1, x1, y1 + 1, rp[3]); }
    // ekrarna
    for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, [x0, y0] = pt(a, 4), [x1, y1] = pt(a, 18); P.linje(x0, y0, x1, y1, rp[1]); P.linje(x0 + 1, y0, x1 + 1, y1, rp[3]); }
    // två fälgar
    for (const [r, b] of [[19.5, 3], [11, 1.6]]) for (let y = 0; y < 50; y++) for (let x = 0; x < 50; x++) { const dx = x - cx, dy = y - cy, q = Math.hypot(dx, dy); if (q > r + b / 2 || q < r - b / 2) continue; const inre = q < r - b / 2 + 1, l = (dx + dy) / q; P.px(x, y, inre && b > 2 ? mo : l < -0.5 ? rp[0] : l < 0.7 ? rp[1] : rp[2]); }
    for (let i = 0; i < 8; i++) { const [x, y] = pt(a0 + i * Math.PI / 4, 19.5); P.px(x, y, R.jarn[0]); P.px(x + 1, y + 1, R.jarn[3]); }
    klot(P, 24, 24, 4, 4, guld ? R.gul : R.jarn); klot(P, 24, 24, 1, 1, R.koppar); P.px(22, 22, R.vit[0]);
  });
}
// fönstren sitter i våningens vänstra del; till höger finns plats för skylten med antalet klara banor
export const FONSTER_W = 16;
export const antalFonster = (w) => (w >= 132 ? 3 : 2);
export const fonsterX = (w, j) => { const n = antalFonster(w), b = w - 38; return Math.round(5 + (j + 0.5) * b / n - FONSTER_W / 2); };
export const fonsterY = (h) => { const fh = Math.max(16, Math.min(30, h - 16)); return { fy: Math.round((h - 5 - fh) / 2) + 1, fh }; };
const SKIF = [H('#a4c4d0'), H('#7c9eb0'), H('#5c7e94'), H('#40586e')];
// varje våning har sitt eget material, så att man känner igen den
function vagg(P, w, h, nr) {
  const typ = nr % 6;
  if (typ === 0) { stenblock(P, 0, 0, w, h, 4, 0); }
  else if (typ === 1 || typ === 3) {
    // korsvirke: gräddvit puts och bruna bjälkar
    const pu = typ === 1 ? [H('#f8ecd0'), H('#ecdcb8')] : [H('#f0dcc0'), H('#dcc4a0')];
    P.rect(0, 0, w, h, pu[0]);
    for (let i = 0; i < w * h / 26; i++) P.px(Math.floor(hash(i, nr, 1) * w), Math.floor(hash(nr, i, 2) * h), pu[1]);
    const st = (x) => { P.rect(x, 0, 4, h, R.tra[2]); P.rect(x, 0, 1, h, R.tra[1]); P.rect(x + 3, 0, 1, h, R.tra[3]); };
    const n = antalFonster(w); for (let j = 1; j < n; j++) st(Math.round((fonsterX(w, j - 1) + fonsterX(w, j) + FONSTER_W) / 2) - 2);
    st(w - 35); const my = Math.round(h / 2) + 2;
    if (typ === 3) for (let i = 0; i < 4; i++) { P.linje(w - 31, 3 + i, w - 5, h - 9 + i, R.tra[i === 0 ? 1 : i === 3 ? 3 : 2]); }
    else { P.rect(w - 31, my + 6, 27, 3, R.tra[2]); P.rect(w - 31, my + 6, 27, 1, R.tra[1]); P.rect(w - 31, my + 9, 27, 1, pu[1]); }
  } else if (typ === 2 || typ === 5) {
    // stående brädor: faluröda eller gyllene
    const rp = typ === 2 ? [H('#dc6450'), H('#c04a3c'), H('#a03a32'), H('#762a2a')] : R.tra;
    for (let x = 0; x < w; x += 6) { const c = hash(x, nr, 4); P.rect(x, 0, 6, h, c < 0.3 ? mix(rp[1], rp[2], 0.35) : c > 0.75 ? mix(rp[1], rp[0], 0.3) : rp[1]); P.rect(x, 0, 1, h, rp[0]); P.rect(x + 5, 0, 1, h, rp[3]); const sy = 5 + Math.floor(hash(nr, x, 6) * (h - 12)); P.rect(x + 2, sy, 1, 5, rp[2]); }
  } else {
    // liggande blågrå panel
    for (let y = 0; y < h; y += 5) { P.rect(0, y, w, 5, SKIF[1]); P.rect(0, y, w, 1, SKIF[0]); P.rect(0, y + 4, w, 1, SKIF[3]); for (let x = (y * 7) % 31; x < w; x += 37) P.rect(x, y + 1, 1, 3, SKIF[2]); for (let i = 0; i < 4; i++) P.rect(Math.floor(hash(i, y, 3) * w), y + 2, 4, 1, SKIF[2]); }
  }
}
const LUCKA = [R.rod, R.gron, R.vit, R.bla, R.rod, R.gron];
export function vaning(w, nr, lage, h = 30) {
  return gor(`van${w}_${nr}_${lage}_${h}`, w, h, (P) => {
    vagg(P, w, h, nr);
    const oppen = lage === 'klar' || lage === 'pagar', stolp = nr % 6 === 0 ? STV : nr % 6 === 2 || nr % 6 === 4 ? [R.vit[0], R.vit[1], R.vit[2], R.tra[2]] : R.tra;
    // skuggsidan till höger, hörnstolparna och skuggan under bjälken ovanför
    skugga(P, w - 9, 0, 9, h, 0.86);
    P.rect(1, 0, 3, h, stolp[1]); P.rect(1, 0, 1, h, stolp[0]); P.rect(3, 0, 1, h, stolp[2]);
    P.rect(w - 5, 0, 4, h, stolp[2]); P.rect(w - 5, 0, 1, h, stolp[1]); P.rect(w - 2, 0, 1, h, stolp[3]);
    skugga(P, 1, 0, w - 2, 2, 0.72); skugga(P, 1, 2, w - 2, 1, 0.86);
    // fönstren
    const { fy, fh } = fonsterY(h), nf = antalFonster(w), lu = LUCKA[nr % 6], ka = nr % 6 === 2 || nr % 6 === 4 ? R.vit : [R.tra[1], R.tra[2], R.tra[3]];
    for (let i = 0; i < nf; i++) {
      const fx = fonsterX(w, i);
      if (lage === 'last' || lage === 'snart') {
        // stängda luckor med en regel
        for (const lx of [fx, fx + 8]) { P.rect(lx, fy, 8, fh, lu[2]); P.rect(lx, fy, 8, 1, lu[1]); P.rect(lx, fy, 1, fh, lu[1]); P.rect(lx + 7, fy, 1, fh, lu[3] ?? R.tra[3]); for (let yy = fy + 3; yy < fy + fh - 1; yy += 3) P.rect(lx + 2, yy, 4, 1, lu[3] ?? R.tra[3]); }
        P.rect(fx - 1, fy + Math.round(fh / 2) - 1, 18, 3, R.tra[2]); P.rect(fx - 1, fy + Math.round(fh / 2) - 1, 18, 1, R.tra[0]); P.rect(fx + 7, fy + Math.round(fh / 2) - 2, 2, 5, R.jarn[2]);
      } else {
        // luckorna uppfällda åt sidorna, ljus karm och varmt ljus inifrån
        for (const lx of [fx - 4, fx + 16]) { P.rect(lx, fy, 4, fh, lu[1]); P.rect(lx, fy, 1, fh, lu[0]); P.rect(lx + 3, fy, 1, fh, lu[2]); P.rect(lx, fy + fh - 1, 4, 1, lu[3] ?? lu[2]); for (let yy = fy + 3; yy < fy + fh - 2; yy += 3) P.rect(lx + 1, yy, 2, 1, lu[2]); }
        P.rect(fx, fy, 16, fh, ka[1]); P.rect(fx, fy, 16, 1, ka[0]); P.rect(fx + 15, fy, 1, fh, ka[2]); P.rect(fx + 1, fy + 1, 14, fh - 2, R.tra[4]);
        const l = lage === 'klar' ? [R.gul[0], H('#fcdc70'), R.gul[1]] : [H('#e8dcb0'), H('#d8c48c'), H('#c4a868')];
        P.rect(fx + 2, fy + 2, 12, fh - 4, l[1]); P.rect(fx + 2, fy + 2, 12, 3, l[0]); P.rect(fx + 2, fy + fh - 6, 12, 4, l[2]); P.rect(fx + 2, fy + 2, 1, 5, R.vit[0]);
      }
      // blomlådan (öppna våningar)
      if (oppen) {
        P.rect(fx - 1, fy + fh, 18, 3, R.tra[2]); P.rect(fx - 1, fy + fh, 18, 1, R.tra[0]); P.rect(fx - 1, fy + fh + 2, 18, 1, R.tra[3]);
        for (let x = 0; x < 16; x++) { const b = 1 + (hash(x, i, nr) < 0.5 ? 1 : 0); P.rect(fx + x, fy + fh - b, 1, b, x % 3 ? R.gras[2] : R.gras[1]); }
        [[2, R.rod[0]], [6, R.vit[0]], [10, R.gul[1]], [14, R.rod[1]]].forEach(([x, c], q) => P.px(fx + x, fy + fh - 2 + (q % 2), lage === 'klar' || q % 2 ? c : R.gras[1]));
      } else { P.rect(fx - 1, fy + fh, 18, 2, ka[1]); P.rect(fx - 1, fy + fh + 1, 18, 1, ka[2]); }
    }
    // en stängd våning är tyst och skum
    if (!oppen) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) P.px(x, y, mix(P.get(x, y), H('#54506c'), 0.3));
    // golvbjälken med bjälkändar
    P.rect(0, h - 5, w, 5, R.tra[2]); P.rect(0, h - 5, w, 1, R.tra[0]); P.rect(0, h - 4, w, 1, R.tra[1]); P.rect(0, h - 1, w, 1, R.tra[4]); P.rect(0, h - 2, w, 1, R.tra[3]);
    for (let x = 5; x < w - 4; x += 13) { P.rect(x, h - 4, 4, 3, R.tra[3]); P.rect(x, h - 4, 3, 2, R.tra[1]); }
    P.rect(0, 0, 1, h, mix(stolp[3], MORK, 0.5)); P.rect(w - 1, 0, 1, h, mix(stolp[3], MORK, 0.5));
  }, false);
}
export function tak(w) {
  return gor(`tak${w}`, w + 16, 52, (P) => {
    const W = w + 16, cx = W / 2, T = [H('#ec7c62'), H('#cc5442'), H('#a83e36'), H('#762a2a')];
    // skorstenen bakom taket
    const sx = Math.round(W * 0.74); stenblock(P, sx, 6, 14, 26, 9, 1); skugga(P, sx + 10, 6, 4, 26, 0.84); P.rect(sx - 1, 4, 16, 3, STV[1]); P.rect(sx - 1, 4, 16, 1, STV[0]); P.rect(sx - 1, 7, 16, 1, STV[3]); P.rect(sx + 3, 3, 8, 1, MORK);
    // tegelrader, lite bredare för varje rad
    for (let r = 0; r < 7; r++) {
      const y = 13 + r * 5, half = Math.round(w * 0.27 + (W / 2 - w * 0.27 - 1) * Math.pow((r + 1) / 7, 1.12)), a = Math.round(cx - half), b = Math.round(cx + half);
      P.rect(a, y, b - a, 5, T[1]);
      for (let x = a - ((r % 2) * 4); x < b; x += 8) {
        const c = hash(x, r, 2), x0 = Math.max(a, x), x1 = Math.min(b, x + 7);
        if (x1 <= x0) continue;
        P.rect(x0, y, x1 - x0, 4, c < 0.22 ? mix(T[1], T[2], 0.6) : c > 0.8 ? mix(T[1], T[0], 0.5) : T[1]); P.rect(x0, y, x1 - x0, 1, T[0]);
        if (x + 7 < b && x + 7 >= a) P.rect(x + 7, y, 1, 4, T[3]);
      }
      P.rect(a, y + 4, b - a, 1, T[2]);
      skugga(P, Math.round(cx + half * 0.55), y, b - Math.round(cx + half * 0.55), 5, 0.88);
      P.rect(a, y, 2, 5, R.vit[1]); P.px(a + 1, y + 4, R.vit[2]); P.rect(b - 2, y, 2, 5, R.vit[2]);
    }
    const rh = Math.round(w * 0.27) + 4; P.rect(Math.round(cx - rh), 11, rh * 2, 3, T[2]); P.rect(Math.round(cx - rh), 11, rh * 2, 1, T[0]); for (let x = Math.round(cx - rh) + 5; x < cx + rh; x += 7) P.rect(x, 11, 1, 3, T[3]);
    // takfoten
    P.rect(0, 48, W, 4, R.vit[1]); P.rect(0, 48, W, 1, R.vit[0]); P.rect(0, 50, W, 1, R.vit[2]); P.rect(0, 51, W, 1, R.tra[3]);
    // takkupan med en glaskula i rosettfönstret
    const kx = Math.round(cx) - 12; P.rect(kx + 2, 28, 20, 19, H('#f8ecd0')); P.rect(kx + 18, 28, 4, 19, H('#dcc8a0'));
    for (let i = 0; i < 13; i++) { P.rect(kx + 12 - i - 2, 16 + i, 3, 2, R.vit[0]); P.rect(kx + 12 + i - 1, 16 + i, 3, 2, R.vit[2]); if (i > 1) P.rect(kx + 12 - i + 1, 17 + i, i * 2 - 2, 1, H('#f8ecd0')); }
    P.ellips(kx + 12, 34, 7, 7, R.tra[3]); P.ellips(kx + 12, 34, 6, 6, R.tra[1]); klot(P, kx + 12, 34, 5, 5, KULRAMP.B); P.rect(kx + 9, 31, 2, 1, R.vit[0]); P.px(kx + 9, 32, R.vit[0]); P.linje(kx + 9, 37, kx + 14, 33, KULRAMP.B[0]);
    // vindflöjeln
    P.rect(Math.round(cx - w * 0.2), 1, 1, 10, R.jarn[3]); const vx = Math.round(cx - w * 0.2); P.rect(vx - 5, 3, 11, 1, R.jarn[2]); P.px(vx + 5, 2, R.gul[1]); P.px(vx + 5, 4, R.gul[1]); P.px(vx + 6, 3, R.gul[1]); P.rect(vx - 6, 2, 2, 3, R.gul[2]); P.px(vx, 0, R.gul[1]);
  });
}
export function grund(w) {
  return gor(`grund${w}`, w + 8, 24, (P) => {
    const W = w + 8, dx = Math.round(W / 2) - 10;
    stenblock(P, 0, 0, W, 24, 12, 0); P.rect(0, 0, W, 2, STV[0]); P.rect(0, 2, W, 1, STV[3]); skugga(P, W - 12, 0, 12, 24, 0.86); skugga(P, 0, 21, W, 3, 0.8);
    for (let i = 0; i < 9; i++) { const x = Math.floor(hash(i, 1, 7) * (W - 6)); P.rect(x, 21 - (i % 2), 5, 1, R.gras[3]); P.rect(x + 1, 20 - (i % 2), 3, 1, R.gras[2]); }
    // porten i en stenbåge
    P.rect(dx, 3, 20, 21, STV[0]); P.rect(dx + 17, 3, 3, 21, STV[2]); P.rect(dx + 2, 5, 16, 19, R.tra[4]);
    for (let x = 0; x < 14; x += 7) { P.rect(dx + 3 + x, 6, 7, 18, R.tra[2]); P.rect(dx + 3 + x, 6, 1, 18, R.tra[1]); P.rect(dx + 9 + x, 6, 1, 18, R.tra[3]); P.rect(dx + 5 + x, 8, 3, 5, R.gul[1]); P.rect(dx + 5 + x, 8, 3, 1, R.gul[0]); P.rect(dx + 5 + x, 15, 3, 6, R.tra[3]); }
    P.px(dx + 8, 15, R.gul[0]); P.px(dx + 11, 15, R.gul[0]);
    // lyktorna
    for (const x of [dx - 7, dx + 23]) { P.rect(x, 6, 4, 1, R.jarn[3]); P.rect(x, 7, 4, 5, R.gul[1]); P.rect(x + 1, 7, 1, 3, R.vit[0]); P.rect(x + 3, 7, 1, 5, R.gul[2]); P.rect(x, 12, 4, 1, R.jarn[3]); }
  });
}
// en liten del bakom kvarnens fönster (rapporten s5): kugghjul i 7×7 eller 9×9
export const miniKugg = (r, f) => gor(`mk${r}${f % 2}`, r * 2 + 3, r * 2 + 3, (P) => kugghjul(P, r + 1, r + 1, r, f, [H('#c08048'), H('#94582e'), H('#6c3c20'), H('#48281a')], R.gul), false);

// ================= landskapet =================
// bäcken: en ruta 32×16 som rullar (4 bilder), med skum vid stranden
export function back(f) {
  return gor(`back${f}`, 32, 16, (P) => {
    const V = R.vatten; P.rect(0, 0, 32, 16, V[2]); P.rect(0, 0, 32, 1, R.vit[0]); P.rect(0, 1, 32, 2, V[1]); P.rect(0, 13, 32, 3, V[3]);
    for (let x = 0; x < 32; x++) { if ((x + f * 2) % 8 < 3) P.px(x, 1, V[0]); if ((x + f * 2) % 11 < 4) P.px(x, 12, V[3]); }
    for (let i = 0; i < 4; i++) { const x = (i * 9 + f * 8) % 32, y = 4 + (i * 5) % 8, l = 3 + (i % 3) * 2; for (let j = 0; j < l; j++) P.px((x + j) % 32, y, V[1]); P.px((x + 1) % 32, y, V[0]); P.px((x + 2) % 32, y, V[0]); }
    P.px((f * 8 + 5) % 32, 9, R.vit[0]);
  }, false);
}
export function gras(nr) {
  return gor(`gras${nr}`, 16, 16, (P) => {
    const G = [H('#a4d458'), H('#8cc64c'), H('#7cb646'), H('#64a03c')];
    P.rect(0, 0, 16, 16, G[1]);
    for (let i = 0; i < 9; i++) { const x = Math.floor(hash(i, nr, 1) * 15), y = Math.floor(hash(nr, i, 2) * 15); P.px(x, y, i % 3 ? G[2] : G[0]); if (i % 2) P.px(x + 1, y, i % 3 ? G[2] : G[0]); }
    const tuva = (x, y) => { P.px(x, y, G[3]); P.px(x + 2, y, G[3]); P.px(x + 1, y + 1, G[3]); P.px(x - 1, y + 1, G[2]); P.px(x + 1, y - 1, G[0]); };
    if (nr !== 2) tuva(3 + nr * 3, 5 + nr * 2); if (nr === 0) tuva(11, 12);
    const blom = (x, y, c) => { P.px(x, y - 1, c); P.px(x - 1, y, c); P.px(x + 1, y, c); P.px(x, y + 1, c); P.px(x, y, R.gul[1]); };
    if (nr === 1) blom(12, 4, R.vit[0]); if (nr === 3) blom(4, 12, H('#ff9ab0'));
  }, false);
}
export function moln(nr) {
  return gor(`moln${nr}`, 46, 18, (P) => {
    const B = nr % 2 ? [[10, 11, 8, 4], [20, 8, 9, 6], [31, 10, 9, 5]] : [[9, 12, 7, 3], [18, 9, 8, 6], [28, 7, 8, 6], [36, 11, 7, 4]];
    for (const [x, y, a, b] of B) P.ellips(x, y + 1, a, b, H('#d4e8f0')); for (const [x, y, a, b] of B) P.ellips(x - 1, y - 1, a - 1, b - 1, R.vit[0]);
    P.rect(5, 14, 36, 2, H('#c0dcea')); P.rect(8, 13, 28, 1, H('#d4e8f0'));
  }, false);
}
export function buske(nr) {
  return gor(`buske${nr}`, 22, 14, (P) => {
    const rp = [R.gras[0], R.gras[1], R.gras[3], R.gras[4]];
    klot(P, 6, 8, 5, 4, rp); klot(P, 15, 8, 5, 4, rp); klot(P, 11, 6, 6, 5, rp);
    for (let i = 0; i < 9; i++) { const x = 3 + Math.floor(hash(i, nr, 4) * 15), y = 3 + Math.floor(hash(nr, i, 5) * 8); if (P.get(x, y) >= 0) { P.px(x, y, i % 2 ? R.gras[2] : R.gras[0]); P.px(x + 1, y, R.gras[3]); } }
    if (nr) for (const [x, y] of [[5, 6], [10, 3], [14, 7], [9, 9]]) { P.px(x, y, R.rod[1]); P.px(x, y - 1, R.rod[0]); }
  });
}
// ett lövträd 38×54 med kronan i klumpar (Drömgårdens träd)
export function trad(nr = 0) {
  return gor(`trad${nr}`, 40, 56, (P) => {
    const G = nr % 2 ? [H('#b8dc60'), H('#90c450'), H('#5c9a3e'), H('#3c7434')] : [H('#9cd05c'), H('#70b04a'), H('#48883c'), H('#2f6636')];
    P.rect(17, 34, 6, 20, R.tra[2]); P.rect(17, 34, 2, 20, R.tra[1]); P.rect(22, 34, 1, 20, R.tra[4]); P.rect(15, 52, 10, 2, R.tra[3]); P.rect(17, 34, 6, 4, R.tra[4]); P.px(19, 45, R.tra[3]); P.px(20, 46, R.tra[3]);
    klot(P, 20, 20, 17, 17, G);
    for (let i = 0; i < 34; i++) { const a = hash(i, nr, 1) * 6.28, r = Math.sqrt(hash(nr, i, 2)) * 14, x = Math.round(20 + Math.cos(a) * r), y = Math.round(20 + Math.sin(a) * r), d = (x - 20) * 0.62 + (y - 20) * 0.78, t = d < -7 ? 0 : d < 3 ? 1 : d < 10 ? 2 : 3; P.rect(x - 2, y, 5, 1, G[t]); P.rect(x - 1, y - 1, 3, 1, G[Math.max(0, t - 1)]); P.rect(x - 1, y + 1, 4, 1, G[Math.min(3, t + 1)]); }
  });
}
// kullarna i två lager bakom kvarnen, i skärmens bredd
export function kullar(w) {
  return gor(`kullar${w}`, w, 70, (P) => {
    const lager = [[34, 9, 31, 0.4, H('#a8d0c8'), H('#98c4bc')], [24, 7, 22, 2.1, H('#94c094'), H('#84b284')], [13, 5, 17, 4, H('#7cae5c'), H('#6a9e50')]];
    for (const [bas, amp, per, fas, c, c2] of lager) for (let x = 0; x < w; x++) { const h = Math.round(bas + Math.sin(x / per + fas) * amp + Math.sin(x / (per * 0.37) + fas) * amp * 0.3); P.rect(x, 70 - h, 1, h, c); P.px(x, 70 - h, mix(c, R.vit[0], 0.3)); if (hash(x, bas, 1) < 0.35) P.rect(x, 70 - h + 3 + Math.floor(hash(bas, x, 2) * 8), 2, 1, c2); }
    // granar i mellanlagret
    for (let i = 0; i * 19 < w; i++) { const x = i * 19 + Math.floor(hash(i, 5, 5) * 12), b = 70 - 12 - Math.floor(hash(i, 6, 6) * 5); for (let y = 0; y < 14; y++) { const q = Math.floor(y / 14 * 5) - (y % 4 === 0 ? 1 : 0); if (q >= 0) { P.rect(x - q, b - 14 + y, q * 2 + 1, 1, H('#5a9460')); P.rect(x - q, b - 14 + y, Math.max(1, q), 1, H('#74ac70')); } } P.rect(x, b, 1, 3, R.tra[3]); }
  }, false);
}
// vass och en sten vid stranden
export const vass = (nr) => gor(`vass${nr}`, 14, 18, (P) => {
  for (const [x, h, k] of nr ? [[3, 12, 1], [6, 15, 0], [9, 10, 1]] : [[4, 14, 1], [8, 11, 0], [10, 15, 1]]) { P.rect(x, 17 - h, 1, h, R.gras[3]); P.px(x + 1, 17 - h + 6, R.gras[2]); if (k) { P.rect(x, 17 - h, 2, 4, R.tra[3]); P.px(x, 17 - h, R.tra[1]); } }
  klot(P, nr ? 9 : 5, 15, 4, 2, STV);
});
// blomtuvor i gräset under knapparna
export const blommor = (nr) => gor(`blom${nr}`, 16, 12, (P) => {
  const c = [R.rod[0], R.vit[0], R.gul[1], R.lila[1]][nr % 4];
  for (const [x, y] of [[3, 5], [8, 3], [12, 6]]) { P.rect(x, y, 1, 11 - y, R.gras[3]); P.px(x + 1, 9, R.gras[2]); P.rect(x - 1, y - 1, 3, 3, c); P.px(x, y, c === R.gul[1] ? R.rod[1] : R.gul[1]); P.px(x + 1, y + 1, mul(c, 0.85)); }
});
export const rok = (f) => gor(`rok${f}`, 13, 13, (P) => { const r = 2 + f; P.ellips(6, 6, r, Math.max(1, r - 1), H('#e4ecec')); P.ellips(5, 5, r - 1, Math.max(1, r - 2), R.vit[0]); }, false);

// ================= verkstaden runt tavlan =================
// Väggen har en ton per våning, takbjälken hänger lampor och längst ner står Brams arbetsbänk.
const VAGGTON = [[H('#b08458'), H('#9c7048'), H('#7c5434')], [H('#a88868'), H('#947254'), H('#74563e')], [H('#a8745c'), H('#945f4a'), H('#734536')], [H('#8c9468'), H('#788054'), H('#5a6040')], [H('#7c8c98'), H('#687884'), H('#4c5a68')], [H('#c09850'), H('#a88040'), H('#84602e')]];
export function rum(w, h, nr, tavBotten, bank) {
  return gor(`rum${w}_${h}_${nr}_${tavBotten}_${bank}`, w, h, (P) => {
    const v = VAGGTON[nr % 6];
    for (let x = 0; x < w; x += 16) { const c = hash(x, nr, 3), bas = c < 0.35 ? mix(v[0], v[1], 0.5) : v[0]; P.rect(x, 0, 16, h, bas); P.rect(x, 0, 1, h, v[2]); P.rect(x + 1, 0, 1, h, mix(v[0], R.bjork[0], 0.3)); P.rect(x + 15, 0, 1, h, v[1]);
      for (let i = 0; i < 5; i++) { const y = Math.floor(hash(x, i, 7) * h); P.rect(x + 4 + (i * 3) % 9, y, 1, 14, v[1]); }
      for (let y = 60 + (x % 48); y < h; y += 120) { P.rect(x + 1, y, 14, 1, v[2]); P.px(x + 4, y - 3, v[2]); P.px(x + 11, y - 3, v[2]); } }
    // stående stolpar vid sidorna och takbjälken
    for (const x of [0, w - 7]) { P.rect(x, 0, 7, h, R.tra[2]); P.rect(x, 0, 1, h, R.tra[1]); P.rect(x + 6, 0, 1, h, R.tra[4]); for (let y = 10; y < h; y += 37) P.rect(x + 3, y, 1, 14, R.tra[3]); }
    P.rect(0, 0, w, 12, R.tra[2]); P.rect(0, 10, w, 2, R.tra[3]); P.rect(0, 12, w, 1, R.tra[4]); for (let x = 9; x < w; x += 31) P.rect(x, 5, 16, 1, R.tra[3]);
    skugga(P, 0, 13, w, 3, 0.8);
    if (bank) {
      // arbetsbänken: tjock skiva, lådor med mässingsknoppar
      skugga(P, 0, bank - 3, w, 3, 0.86);
      P.rect(0, bank, w, h - bank, R.tra[3]); P.rect(0, bank, w, 7, R.tra[1]); P.rect(0, bank, w, 1, H('#f4cc90')); P.rect(0, bank + 1, w, 1, R.tra[0]); P.rect(0, bank + 6, w, 1, R.tra[2]); P.rect(0, bank + 7, w, 2, R.tra[4]);
      for (let x = 6; x < w; x += 29) P.rect(x, bank + 4, 13, 1, R.tra[2]);
      const lh = h - bank - 12; if (lh > 10) for (let i = 0, n = Math.max(3, Math.round(w / 78)), lw = Math.floor((w - 6) / n); i < n; i++) { const x = 3 + i * lw; P.rect(x + 1, bank + 11, lw - 3, lh, R.tra[2]); P.rect(x + 1, bank + 11, lw - 3, 1, R.tra[1]); P.rect(x + 1, bank + 11, 1, lh, R.tra[1]); P.rect(x + lw - 3, bank + 11, 1, lh, R.tra[4]); const kn = bank + 39; if (kn + 4 < h) { klot(P, x + (lw >> 1), kn, 2, 2, R.gul); P.rect(x + (lw >> 1) - 2, kn + 3, 5, 1, R.tra[4]); } }
    }
  }, false);
}
// sakerna på bänken: kulburken, verktygslådan och en rulle med ritningar
export const burk = () => gor('burk', 24, 30, (P) => {
  P.rect(3, 6, 18, 23, H('#cfe6ea')); P.rect(3, 6, 1, 23, R.vit[0]); P.rect(19, 6, 2, 23, H('#9cc0cc'));
  const F = ['R', 'B', 'Y', 'G']; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r === 3 ? 1 : 0); i++) klot(P, 6 + i * 4 + (r % 2), 26 - r * 4, 2, 2, KULRAMP[F[(i + r * 3) % 4]]);
  P.rect(5, 8, 2, 12, R.vit[0]); P.rect(3, 28, 18, 1, H('#9cc0cc')); P.rect(2, 2, 20, 4, R.tra[1]); P.rect(2, 2, 20, 1, R.tra[0]); P.rect(2, 5, 20, 1, R.tra[3]); P.rect(9, 0, 6, 2, R.tra[2]);
});
export const verktyg = () => gor('verktyg', 38, 26, (P) => {
  // hammare, såg och penna sticker upp ur lådan
  P.rect(8, 4, 2, 12, R.tra[1]); P.rect(9, 4, 1, 12, R.tra[2]); P.rect(4, 2, 10, 4, R.jarn[1]); P.rect(4, 2, 10, 1, R.jarn[0]); P.rect(4, 5, 10, 1, R.jarn[3]);
  P.rect(18, 3, 3, 12, R.gul[1]); P.rect(20, 3, 1, 12, R.gul[2]); P.rect(18, 2, 3, 1, R.buk[0]); P.px(19, 1, HAL);
  P.rect(26, 5, 6, 10, R.jarn[1]); P.rect(26, 5, 1, 10, R.jarn[0]); for (let y = 5; y < 15; y += 2) P.px(32, y, R.jarn[2]); P.rect(26, 1, 6, 4, R.rod[1]); P.rect(28, 2, 2, 2, HAL);
  lada(P, 1, 13, 36, 12, R.rod); P.rect(1, 17, 36, 1, R.rod[3]); P.rect(16, 15, 6, 4, R.gul[1]); P.rect(16, 18, 6, 1, R.gul[2]); P.rect(3, 15, 6, 1, R.rod[0]);
});
export const rulle = () => gor('rulle', 34, 14, (P) => {
  for (const [x, y, w] of [[3, 7, 28], [6, 1, 22]]) { P.rect(x, y, w, 6, R.rit[2]); P.rect(x, y, w, 1, R.rit[0]); P.rect(x, y + 1, w, 1, R.rit[1]); P.rect(x, y + 5, w, 1, R.rit[4]); P.rect(x + w - 4, y, 4, 6, R.vit[1]); P.rect(x + w - 3, y + 1, 2, 4, R.rit[3]); P.rect(x + 9, y, 3, 6, R.rod[1]); P.rect(x + 9, y, 3, 1, R.rod[0]); }
});
export const lampa = (h) => gor(`lampa${h}`, 14, h + 14, (P) => {
  P.rect(6, 0, 1, h, R.jarn[3]); P.rect(5, h, 4, 2, R.jarn[2]); P.rect(3, h + 2, 8, 2, R.rod[1]); P.rect(2, h + 4, 10, 2, R.rod[1]); P.rect(3, h + 2, 3, 2, R.rod[0]); P.rect(1, h + 6, 12, 2, R.rod[2]); P.rect(1, h + 6, 4, 1, R.rod[0]); P.rect(4, h + 8, 6, 3, R.gul[0]); P.rect(5, h + 8, 3, 1, R.vit[0]); P.rect(5, h + 11, 4, 1, R.gul[1]);
});
// lådan med facken (n fack på en rad)
export function fackLada(w, h) {
  return gor(`fack${w}x${h}`, w, h, (P) => {
    P.rect(0, 1, w, h - 2, R.tra[2]); P.rect(1, 0, w - 2, h, R.tra[2]); P.rect(1, 0, w - 2, 1, R.tra[0]); P.rect(0, 1, 1, h - 2, R.tra[1]); P.rect(1, h - 2, w - 2, 2, R.tra[4]); P.rect(w - 1, 1, 1, h - 2, R.tra[4]);
    P.rect(3, 3, w - 6, h - 6, mix(R.tra[4], MORK, 0.35));
  }, false);
}

// ================= ikoner (16×16, med sel-out) =================
const cirkel = (P, cx, cy, r, c) => P.ellips(cx, cy, r, r, c);
const IK = {
  ledtrad(P) { klot(P, 8, 6, 5, 5, R.gul); P.rect(6, 10, 5, 1, R.gul[2]); P.rect(6, 11, 5, 1, R.jarn[0]); P.rect(6, 12, 5, 1, R.jarn[2]); P.rect(6, 13, 5, 1, R.jarn[1]); P.rect(7, 14, 3, 1, R.jarn[3]); P.rect(5, 3, 2, 2, R.vit[0]); P.px(7, 8, R.gul[3]); P.px(9, 8, R.gul[3]); P.px(8, 7, R.gul[3]); P.rect(8, 9, 1, 2, R.gul[3]); },
  hus(P) { IK.kvarn(P); },
  kugge(P) { kugghjul(P, 8, 8, 5, 0, R.jarn, R.jarn); cirkel(P, 8, 8, 2, R.jarn[3]); P.px(8, 8, HAL); P.px(7, 8, HAL); P.px(8, 7, HAL); P.px(9, 8, HAL); P.px(8, 9, HAL); },
  gava(P) { P.rect(2, 7, 12, 7, R.rod[1]); P.rect(2, 7, 1, 7, R.rod[0]); P.rect(12, 7, 2, 7, R.rod[2]); P.rect(2, 13, 12, 1, R.rod[3]); P.rect(1, 4, 14, 3, R.rod[1]); P.rect(1, 4, 14, 1, R.rod[0]); P.rect(1, 6, 14, 1, R.rod[3]); P.rect(7, 4, 3, 10, R.gul[1]); P.rect(7, 4, 1, 10, R.gul[0]); P.rect(9, 4, 1, 10, R.gul[2]); for (const [x, d] of [[6, -1], [10, 1]]) { P.rect(Math.min(x, x + d * 2), 1, 3, 2, R.gul[1]); P.px(x + d, 1, R.gul[0]); P.px(x + d, 2, R.gul[3]); P.px(x, 3, R.gul[2]); } P.px(8, 3, R.gul[1]); },
  butik(P) { P.rect(2, 7, 12, 7, R.tra[1]); for (let x = 2; x < 14; x += 3) { P.rect(x, 7, 1, 7, R.tra[0]); P.rect(x + 2, 7, 1, 7, R.tra[3]); } P.rect(1, 6, 14, 2, R.tra[1]); P.rect(1, 6, 14, 1, R.tra[0]); P.rect(2, 11, 12, 1, R.jarn[1]); P.rect(2, 13, 12, 1, R.tra[3]); klot(P, 5, 4, 2, 2, KULRAMP.R); klot(P, 11, 4, 2, 2, KULRAMP.B); klot(P, 8, 3, 2, 2, KULRAMP.Y); P.rect(1, 6, 14, 1, R.tra[0]); },
  samling(P) { P.rect(2, 4, 12, 10, H('#d8eef4')); P.rect(2, 4, 1, 10, R.vit[0]); P.rect(13, 4, 1, 10, H('#a4c8d4')); P.rect(3, 1, 10, 3, R.tra[1]); P.rect(3, 1, 10, 1, R.tra[0]); P.rect(3, 3, 10, 1, R.tra[3]); klot(P, 5, 11, 2, 2, KULRAMP.R); klot(P, 10, 11, 2, 2, KULRAMP.B); klot(P, 8, 7, 2, 2, KULRAMP.Y); P.px(4, 10, R.vit[0]); P.px(9, 10, R.vit[0]); P.px(7, 6, R.vit[0]); },
  vanner(P) { for (const [x, tr] of [[4, R.bla], [11, R.rod]]) { P.rect(x - 2, 9, 6, 5, tr[1]); P.rect(x - 2, 9, 2, 5, tr[0]); P.rect(x + 3, 9, 1, 5, tr[2]); P.rect(x - 2, 2, 2, 2, R.pals[1]); P.rect(x + 2, 2, 2, 2, R.pals[2]); klot(P, x + 0, 6, 3, 3, R.pals); P.rect(x - 1, 7, 3, 2, R.buk[0]); P.px(x - 1, 5, MORK); P.px(x + 1, 5, MORK); P.px(x, 7, HAL); } },
  dagens(P) { P.rect(2, 3, 12, 11, R.vit[0]); P.rect(13, 3, 1, 11, R.vit[2]); P.rect(2, 13, 12, 1, R.vit[2]); P.rect(2, 3, 12, 3, R.rod[1]); P.rect(2, 3, 12, 1, R.rod[0]); P.rect(4, 1, 2, 3, R.jarn[1]); P.rect(10, 1, 2, 3, R.jarn[1]); P.px(5, 3, R.jarn[3]); P.px(11, 3, R.jarn[3]); for (const y of [7, 9]) for (const x of [3, 11]) P.px(x, y, R.vit[2]); klot(P, 8, 10, 3, 3, KULRAMP.B); P.px(6, 8, R.vit[0]); P.px(7, 8, R.vit[0]); },
  las(P) { P.rect(4, 2, 8, 5, R.jarn[1]); P.rect(4, 2, 8, 1, R.jarn[0]); P.rect(6, 4, 4, 3, MORK); P.rect(11, 3, 1, 4, R.jarn[3]); P.rect(3, 7, 10, 7, R.gul[1]); P.rect(3, 7, 10, 1, R.gul[0]); P.rect(3, 7, 1, 7, R.gul[0]); P.rect(12, 8, 1, 6, R.gul[2]); P.rect(3, 13, 10, 1, R.gul[3]); P.rect(7, 9, 2, 2, HAL); P.rect(7, 11, 2, 1, R.tra[4]); },
  nyckel(P) { cirkel(P, 5, 5, 4, R.gul[1]); P.rect(3, 2, 3, 1, R.gul[0]); P.rect(2, 3, 1, 3, R.gul[0]); cirkel(P, 5, 5, 1, HAL); for (let i = 0; i < 7; i++) { P.rect(7 + i, 7 + i, 2, 2, R.gul[1]); P.px(8 + i, 8 + i, R.gul[2]); } P.rect(12, 10, 2, 2, R.gul[2]); P.rect(10, 8, 3, 1, R.gul[2]); },
  bock(P) { for (let i = 0; i < 3; i++) { const c = [R.gron[0], R.gron[1], R.gron[2]][i]; P.linje(3, 7 + i, 6, 10 + i, c); P.linje(6, 10 + i, 13, 3 + i, c); } },
  angra(P) { for (let r = 3.4; r <= 5.4; r += 0.5) for (let t = -60; t <= 180; t += 5) { const a = t * Math.PI / 180; P.px(9 + Math.cos(a) * r, 9 - Math.sin(a) * r, r > 4.6 ? R.vit[0] : R.vit[2]); } for (let i = 0; i < 4; i++) P.rect(1 + i, 8 + i, 7 - i * 2, 1, i ? R.vit[1] : R.vit[0]); },
  rensa(P) { P.rect(3, 5, 10, 9, R.jarn[1]); P.rect(3, 5, 2, 9, R.jarn[0]); P.rect(11, 5, 2, 9, R.jarn[2]); P.rect(3, 13, 10, 1, R.jarn[3]); P.rect(2, 3, 12, 2, R.jarn[1]); P.rect(2, 3, 12, 1, R.jarn[0]); P.rect(6, 1, 4, 2, R.jarn[2]); for (const x of [6, 9]) P.rect(x, 7, 1, 5, R.jarn[3]); },
  kor(P) { for (let y = 0; y < 11; y++) { const w = y < 6 ? y : 10 - y; P.rect(5, 3 + y, w * 1.5 + 2, 1, y < 5 ? R.vit[0] : R.vit[2]); } },
  stopp(P) { P.rect(4, 4, 9, 9, R.vit[1]); P.rect(4, 4, 9, 1, R.vit[0]); P.rect(4, 4, 1, 9, R.vit[0]); P.rect(4, 12, 9, 1, R.vit[2]); P.rect(12, 5, 1, 8, R.vit[2]); },
  snabb(P) { for (const bx of [2, 8]) for (let y = 0; y < 9; y++) { const w = y < 5 ? y : 8 - y; P.rect(bx, 4 + y, w + 2, 1, y < 4 ? R.vit[0] : R.vit[2]); } },
  meny(P) { for (const y of [3, 7, 11]) { P.rect(3, y, 11, 2, R.vit[0]); P.rect(3, y + 1, 11, 1, R.vit[2]); } },
  fler(P) { lada(P, 1, 5, 8, 8, R.bla); lada(P, 4, 2, 8, 8, R.rod); lada(P, 7, 6, 8, 8, R.gul); P.rect(9, 9, 1, 3, HAL); P.rect(8, 10, 3, 1, HAL); P.px(12, 9, R.rod[1]); P.px(13, 10, R.rod[1]); },
  dela(P) { lada(P, 3, 8, 11, 6, R.bla); P.rect(6, 8, 5, 3, R.bla[3]); P.rect(7, 4, 3, 7, R.vit[0]); P.rect(9, 5, 1, 6, R.vit[2]); for (let i = 0; i < 4; i++) P.rect(8 - i, 1 + i, i * 2 + 1, 1, R.vit[0]); },
  droppe(P) { const b = [0, 1, 1, 2, 3, 4, 5, 5, 5, 5, 4, 3]; b.forEach((w, y) => { P.rect(8 - w, 2 + y, w * 2 + 1, 1, R.vatten[1]); if (w > 1) { P.rect(8 + w - 1, 2 + y, 2, 1, R.vatten[2]); P.px(8 - w, 2 + y, R.vatten[0]); } if (y > 9) P.rect(8 - w + 1, 2 + y, w * 2, 1, R.vatten[2]); }); P.rect(5, 8, 1, 3, R.vit[0]); P.px(6, 7, R.vit[0]); },
  trofe(P) { P.rect(4, 1, 9, 7, R.gul[1]); P.rect(4, 1, 9, 1, R.gul[0]); P.rect(4, 1, 2, 7, R.gul[0]); P.rect(11, 2, 2, 6, R.gul[2]); P.rect(5, 8, 7, 1, R.gul[2]); P.ram(1, 2, 4, 4, R.gul[2]); P.ram(12, 2, 4, 4, R.gul[2]); P.rect(4, 2, 1, 4, R.gul[0]); P.rect(12, 2, 1, 4, R.gul[2]); P.rect(7, 9, 3, 2, R.gul[2]); P.rect(7, 9, 1, 2, R.gul[1]); P.rect(4, 11, 9, 3, R.tra[1]); P.rect(4, 11, 9, 1, R.tra[0]); P.rect(4, 13, 9, 1, R.tra[3]); P.rect(8, 3, 1, 3, R.vit[0]); P.rect(7, 4, 3, 1, R.vit[0]); },
  karta(P) { P.rect(2, 3, 12, 10, R.rit[2]); for (let x = 4; x < 14; x += 3) P.rect(x, 3, 1, 10, R.rit[1]); for (let y = 5; y < 13; y += 3) P.rect(2, y, 12, 1, R.rit[1]); P.rect(2, 3, 12, 1, R.rit[0]); P.linje(4, 11, 11, 5, R.vit[0]); },
  kvarn(P) { P.rect(2, 7, 9, 7, H('#f8ecd0')); P.rect(9, 7, 2, 7, H('#dcc8a0')); P.rect(2, 10, 9, 1, R.tra[2]); for (let y = 0; y < 6; y++) { P.rect(6 - y, 1 + y, 2 + y * 2, 1, y % 2 ? R.tak[1] : R.tak[0]); P.px(7 + y, 1 + y, R.tak[2]); } P.rect(5, 11, 3, 3, R.tra[3]); P.rect(3, 8, 2, 2, R.gul[1]); P.rect(8, 8, 2, 2, R.gul[1]); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const q = x * x + y * y; if ((q >= 8 && q <= 14) || (q < 8 && (x === 0 || y === 0))) P.px(11 + x, 10 + y, x + y < 0 ? R.tra[1] : R.tra[3]); } P.px(11, 10, R.jarn[0]); },
  bygg(P) { P.linje(3, 13, 10, 6, R.tra[1]); P.linje(4, 13, 11, 6, R.tra[2]); P.linje(3, 12, 9, 6, R.tra[0]); for (let i = 0; i < 4; i++) { P.linje(6 + i, 3 + i, 9 + i, 0 + i + 1, R.jarn[i < 1 ? 0 : i < 3 ? 1 : 3]); P.linje(7 + i, 3 + i, 10 + i, i + 1, R.jarn[i < 1 ? 0 : i < 3 ? 1 : 3]); } },
};
export function ikon(namn) {
  return gor('ik_' + namn, 16, 16, (P) => (IK[namn] || IK.las)(P));
}
// ett kryss i vitt för stängknappen, och den röda pricken för nyheter
export const krysset = () => gor('kryss', 9, 9, (P) => { for (let i = 0; i < 7; i++) for (const w of [0, 1]) { P.px(1 + i + (i < 6 ? w : 0), 1 + i, R.vit[0]); P.px(7 - i - (i < 6 ? w : 0), 1 + i, R.vit[i > 3 ? 1 : 0]); } });
export const nyprick = () => gor('nyprick', 9, 9, (P) => { klot(P, 4, 4, 3, 3, R.rod); P.rect(4, 2, 1, 3, R.vit[0]); P.px(4, 6, R.vit[0]); });

// delens ikon i lådan (18×18): en liten version av delen
export function delIkon(typ) {
  return gor('di_' + typ, 18, 18, (P) => {
    const T = R.tra, K = R.koppar, J = R.jarn;
    if (typ === 'ramp') { P.rect(8, 10, 3, 7, T[2]); P.rect(8, 10, 1, 7, T[1]); P.rect(6, 16, 7, 1, J[2]); for (let x = 1; x < 17; x++) { const y = 4 + Math.round((x - 1) * 0.5); P.px(x, y - 2, T[2]); P.px(x, y - 1, T[3]); P.px(x, y, T[0]); P.rect(x, y + 1, 1, 2, T[1]); P.px(x, y + 3, T[3]); } for (const x of [2, 14]) P.rect(x, 5 + Math.round((x - 1) * 0.5), 1, 2, J[1]); }
    else if (typ === 'tratt') { for (let y = 2; y < 12; y++) { const a = Math.round(1 + (y - 2) * 0.55); P.rect(a, y, 18 - a * 2, 1, mix(K[3], MORK, 0.2)); P.px(a, y, K[0]); P.rect(a + 1, y, 2, 1, K[1]); P.rect(15 - a, y, 2, 1, K[2]); P.px(17 - a, y, K[3]); } P.rect(0, 1, 4, 2, K[0]); P.rect(14, 1, 4, 2, K[1]); P.rect(6, 12, 2, 4, K[1]); P.rect(10, 12, 2, 4, K[2]); P.rect(8, 12, 2, 4, HAL); P.rect(5, 15, 3, 1, K[0]); P.rect(10, 15, 3, 1, K[2]); }
    else if (typ === 'studs') { P.rect(8, 13, 2, 3, J[2]); P.rect(5, 16, 8, 1, J[1]); klot(P, 9, 8, 6, 6, R.gummi); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const q = x * x + y * y; if (q > 9 && q <= 18) P.px(9 + x, 8 + y, x + y < 1 ? R.vit[0] : R.vit[2]); } P.px(8, 7, R.vit[0]); P.px(6, 3, R.vit[0]); }
    else if (typ === 'vaxel') { P.rect(8, 11, 2, 5, J[2]); P.rect(5, 16, 8, 1, J[1]); planka(P, 2, 8, 15, 13, T, 3); klot(P, 9, 11, 2, 2, J); vinkel(P, 5, 3, -1, 0, R.gul[1], R.gul[2]); vinkel(P, 13, 3, 1, 0, R.gul[1], R.gul[2]); }
    else if (typ === 'magnet') { for (const x of [3, 11]) { P.rect(x, 10, 4, 5, R.rod[1]); P.rect(x, 10, 1, 5, R.rod[0]); } P.rect(4, 13, 10, 3, R.rod[1]); P.rect(5, 15, 8, 1, R.rod[3]); P.rect(7, 11, 4, 2, HAL); P.rect(1, 7, 16, 1, J[0]); P.rect(1, 8, 16, 1, J[1]); P.rect(1, 9, 16, 1, J[3]); for (const x of [5, 11]) vinkel(P, x, 3, 1, 0, R.gul[0], R.gul[1]); }
    else if (typ === 'hiss') { P.rect(4, 2, 10, 13, mix(T[4], MORK, 0.3)); for (const x of [2, 13]) { P.rect(x, 1, 3, 16, T[1]); P.rect(x, 1, 1, 16, T[0]); P.rect(x + 2, 1, 1, 16, T[3]); } P.rect(2, 1, 14, 2, T[1]); P.rect(2, 1, 14, 1, T[0]); for (let y = 3; y < 9; y++) P.px(9, y, y % 2 ? J[0] : J[2]); P.rect(5, 9, 8, 2, K[1]); P.rect(5, 9, 8, 1, K[0]); P.rect(6, 11, 6, 3, K[2]); P.rect(10, 11, 2, 3, K[3]); }
    else if (typ === 'tunnel') { cirkel(P, 9, 9, 7, K[1]); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, x = Math.cos(a) * 7, y = Math.sin(a) * 7; P.px(Math.round(9 + x), Math.round(9 + y), x + y < -4 ? K[0] : x + y < 4 ? K[1] : K[3]); } cirkel(P, 9, 9, 5, R.gul[1]); cirkel(P, 9, 9, 4, MORK); cirkel(P, 10, 10, 3, H('#4a3430')); P.rect(9, 6, 1, 6, R.vit[0]); P.px(8, 10, R.vit[0]); P.px(10, 10, R.vit[0]); P.px(7, 9, R.vit[0]); P.px(11, 9, R.vit[0]); }
    else if (typ === 'kugg') { kugghjul(P, 9, 9, 6, 0, J); planka(P, 1, 6, 16, 12, T, 3); klot(P, 9, 9, 1, 1, K); }
    else if (typ[0] === 'S') { const f = KULRAMP[typ[1]]; for (const [x, y] of [[1, 6], [14, 9]]) { P.rect(x, y, 3, 16 - y, J[1]); P.rect(x + 2, y, 1, 16 - y, J[3]); klot(P, x + 1, y - 2, 2, 2, f); P.px(x, y - 3, R.vit[0]); } for (let x = 2; x < 16; x++) { const y = 8 + Math.round((x - 2) * 0.3), hal = x > 3 && x < 14 && x % 3; P.px(x, y, f[0]); P.px(x, y + 1, hal ? HAL : f[1]); P.px(x, y + 2, hal ? HAL : f[2]); P.px(x, y + 3, f[3]); } }
  });
}
