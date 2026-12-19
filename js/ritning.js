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
// en tjock linje (planka) i bildpunkter: ljus ovansida, bas, mörk undersida
function planka(P, x0, y0, x1, y1, ramp, tj = 3) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    P.px(x, y - 1, ramp[0]);
    for (let j = 0; j < tj - 1; j++) P.px(x, y + j, ramp[1]);
    P.px(x, y + tj - 1, ramp[3]);
    if (i % 7 === 3) P.px(x, y, ramp[2]);   // fog mellan brädorna
  }
}

// ================= kulorna (9×9) =================
// v = vridning 0–3 (kvarts varv): mönstret vrids när kulan rullar (rapporten a2); glansen och ljuset står still
export function kula(f, skal = 'glas', v = 0) {
  return gor(`kula${f}${skal}${v}`, 9, 9, (P) => {
    const q = (x, y, c) => { let dx = x - 4, dy = y - 4; for (let i = 0; i < v; i++) [dx, dy] = [-dy, dx]; P.px(4 + dx, 4 + dy, c); };
    let rp = KULRAMP[f] || KULRAMP.R;
    if (skal === 'mane') rp = rp.map((c, i) => mix(c, H('#f4f0ff'), i === 0 ? 0.3 : 0.38));
    klot(P, 4, 4, 3, 3, rp);
    const vit = H('#fff8ec');
    if (skal === 'virvel') { q(2, 5, rp[0]); q(3, 4, rp[0]); q(4, 4, rp[0]); q(5, 3, rp[0]); q(6, 2, rp[0]); q(3, 6, rp[3]); }
    if (skal === 'kattoga') { q(4, 2, H('#fff0a0')); q(4, 3, H('#f6d050')); q(4, 4, H('#fff0a0')); q(4, 5, H('#f6d050')); q(4, 6, H('#d8a030')); }
    if (skal === 'prick') { q(5, 3, vit); q(3, 5, vit); q(6, 6, vit); }
    if (skal === 'stjarna') { q(5, 4, vit); q(4, 4, rp[0]); q(6, 4, rp[0]); q(5, 3, rp[0]); q(5, 5, rp[0]); q(2, 6, vit); }
    if (skal === 'rand') for (let x = 1; x <= 7; x++) q(x, 4, rp[0]);
    if (skal === 'bubbla') { q(5, 3, vit); q(6, 4, rp[0]); q(3, 5, rp[0]); q(4, 6, vit); }
    if (skal === 'regnbage') { const rb = [H('#e8604c'), H('#f6d050'), H('#86c04a'), H('#5a90dc'), H('#a874d0')]; for (let x = 2; x <= 6; x++) q(x, 5, rb[x - 2]); }
    if (skal === 'kvarn') { q(5, 5, H('#b0a898')); q(3, 4, H('#8a8278')); q(6, 3, H('#b0a898')); }
    if (skal === 'glas') { q(5, 6, rp[0]); q(6, 5, rp[0]); }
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
    // glansen: alltid en ljus prick uppe till vänster
    P.px(2, 2, vit); P.px(3, 2, rp[0]); P.px(2, 3, rp[0]);
    P.kontur();
    if (skal === 'guld') for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const c = P.get(x, y); if (c >= 0 && (x === 0 || y === 0 || x === 8 || y === 8 || P.get(x - 1, y) < 0 || P.get(x + 1, y) < 0 || P.get(x, y - 1) < 0 || P.get(x, y + 1) < 0)) P.px(x, y, (x + y) % 3 ? H('#d8a030') : H('#fff0a0')); }
  }, false);
}

// ================= tavlan (björkträ med blyertsrutor) =================
export function tavla(w, h) {
  return gor(`tavla${w}x${h}`, w, h, (P) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const bradd = Math.floor(x / 48);
      const ad = (A().hash(bradd, Math.floor(y / 3), 7) < 0.12) || (A().hash(x >> 1, y, bradd) < 0.015);
      P.px(x, y, ad ? R.bjork[2] : (bradd % 2 ? R.bjork[1] : mix(R.bjork[1], R.bjork[0], 0.4)));
    }
    for (let x = 48; x < w; x += 48) for (let y = 0; y < h; y++) P.px(x, y, R.bjork[3]);
    // blyertsrutor: små kryss i rutornas hörn
    for (let y = 24; y < h; y += 24) for (let x = 24; x < w; x += 24) { P.px(x, y, R.bjork[3]); P.px(x - 1, y, R.bjork[2]); P.px(x + 1, y, R.bjork[2]); P.px(x, y - 1, R.bjork[2]); P.px(x, y + 1, R.bjork[2]); }
  }, false);
}
// ramen runt tavlan (mörkt trä) – ritas som rektanglar i spelvy.js

// ================= delarna (24×24, eller n×24 för långa rännor) =================
export function ranna(n, hoger, spoke = false) {
  return gor(`ranna${n}${hoger}${spoke}`, n * 24 + 2, 26, (P) => {
    const len = n * 24, hog = n === 1 ? 5 : 3, lag = n === 1 ? 17 : 21;
    const y0 = hoger ? hog : lag, y1 = hoger ? lag : hog;
    const rp = spoke ? R.rit : R.tra;
    // stöttor ner till under rännan
    for (let i = 1; i < n * 2; i += 2) {
      const x = Math.round(i * 12), y = Math.round(y0 + (y1 - y0) * (x / len));
      P.rect(x, y + 2, 2, 24 - y - 1, rp[3]); P.px(x, y + 2, rp[2]);
    }
    planka(P, 1, y0 + 1, len, y1 + 1, rp, 4);
    // kanter (läppar) så att det ser ut som en ränna
    P.px(1, y0 - 1, rp[2]); P.px(len, y1 - 1, rp[2]);
  });
}
export function tratt(spoke = false) {
  return gor(`tratt${spoke}`, 26, 26, (P) => {
    const rp = spoke ? R.rit : R.koppar;
    planka(P, 1, 2, 7, 16, rp, 3);
    planka(P, 24, 2, 18, 16, rp, 3);
    P.rect(6, 16, 3, 3, rp[2]); P.rect(17, 16, 3, 3, rp[2]);
    P.px(2, 1, rp[0]); P.px(23, 1, rp[0]);
  });
}
export function studs(spoke = false, tryck = 0) {
  return gor(`studs${spoke}${tryck}`, 26, 26, (P) => {
    const rp = spoke ? R.rit : R.gummi;
    P.rect(12, 18, 3, 7, spoke ? R.rit[3] : R.jarn[2]);
    klot(P, 13, 13, 6 + tryck, 6 - tryck, rp);
    P.px(10, 10, R.vit[0]); P.px(11, 10, rp[0]);
  });
}
export function vaxel(hoger, spoke = false) {
  return gor(`vaxel${hoger}${spoke}`, 26, 26, (P) => {
    const rp = spoke ? R.rit : R.tra;
    const a = hoger ? 0.46 : -0.46, cx = 13, cy = 14, hl = 9.5;
    planka(P, cx - Math.cos(a) * hl, cy - Math.sin(a) * hl, cx + Math.cos(a) * hl, cy + Math.sin(a) * hl, rp, 3);
    klot(P, cx, cy + 1, 2, 2, spoke ? R.rit : R.jarn);
    // en liten pil som visar åt vilket håll nästa kula går
    const px = hoger ? 19 : 6;
    P.px(px, 4, R.gul[1]); P.px(px + (hoger ? 1 : -1), 5, R.gul[1]); P.px(px, 6, R.gul[1]); P.px(px - (hoger ? 1 : -1), 5, R.gul[2]);
  });
}
export function magnet(hoger, spoke = false) {
  return gor(`magnet${hoger}${spoke}`, 26, 26, (P) => {
    const rp = spoke ? R.rit : R.jarn;
    planka(P, 1, 18, 24, 18, rp, 4);
    for (let x = 3; x < 24; x += 6) P.rect(x, 18, 3, 2, spoke ? R.rit[2] : R.rod[1]);
    // pilar
    const d = hoger ? 1 : -1;
    for (const bx of [8, 17]) { for (let i = 0; i < 3; i++) { P.px(bx + d * i, 10 + i, R.gul[1]); P.px(bx + d * i, 14 - i, R.gul[1]); } }
  });
}
export function sluss(f, spoke = false) {
  return gor(`sluss${f}${spoke}`, 26, 26, (P) => {
    const rp = spoke ? R.rit : KULRAMP[f];
    planka(P, 1, 10, 24, 17, rp, 3);
    // galler: små hål som en kula i rätt färg faller igenom
    for (let x = 4; x < 23; x += 4) { const y = Math.round(10 + 7 * (x - 1) / 23); P.px(x, y + 1, rp[3]); }
    P.rect(1, 6, 2, 12, spoke ? R.rit[3] : R.jarn[2]); P.rect(23, 6, 2, 14, spoke ? R.rit[3] : R.jarn[2]);
  });
}
// kulhissen (våning 4): två stolpar, linan och en kopparskopa nere i rutan; pilen visar var kulan kommer ut
export function hiss(hoger, spoke = false) {
  return gor(`hiss${hoger}${spoke}`, 26, 26, (P) => {
    const rp = spoke ? R.rit : R.tra, mp = spoke ? R.rit : R.koppar;
    P.rect(4, 1, 2, 24, rp[3]); P.rect(4, 1, 1, 24, rp[1]);
    P.rect(20, 1, 2, 24, rp[3]); P.rect(21, 1, 1, 24, rp[2]);
    P.rect(12, 1, 1, 14, spoke ? R.rit[2] : R.jarn[2]);
    // skopan
    P.rect(7, 15, 12, 2, mp[1]); P.rect(8, 17, 10, 3, mp[2]); P.rect(9, 20, 8, 1, mp[3]); P.px(7, 15, mp[0]); P.px(8, 15, mp[0]);
    // hjulet uppe
    klot(P, 12, 3, 2, 2, spoke ? R.rit : R.jarn);
    // pil åt sidan kulan släpps
    const px = hoger ? 15 : 9, d = hoger ? 1 : -1;
    for (let i = 0; i < 3; i++) { P.px(px + d * i, 7 + i, R.gul[1]); P.px(px + d * i, 11 - i, R.gul[1]); }
  });
}
// tunneln spelaren lägger (våning 5): samma hål som kartans tunnlar men på en träplatta med kopparkant
export function deltunnel(ut, nr, spoke = false) {
  return gor(`deltunnel${ut}${nr}${spoke}`, 26, 26, (P) => {
    const rp = spoke ? R.rit : R.koppar;
    P.rect(3, 4, 20, 19, rp[2]); P.rect(3, 4, 20, 1, rp[0]); P.rect(3, 4, 1, 19, rp[1]); P.rect(22, 4, 1, 19, rp[3]); P.rect(3, 22, 20, 1, rp[3]);
    P.ellips(13, 14, 6, 6, H('#2a1c1e'));
    P.ellips(13, 14, 5, 5, H('#3a2a2a'));
    const f = nr < 0 ? R.sten[1] : [R.gul[1], R.rod[1], R.bla[1], R.gron[1]][nr % 4];
    P.rect(5, 6, 4, 3, f);
    const pil = ut ? [[13, 16], [12, 15], [14, 15], [13, 17]] : [[13, 12], [12, 11], [14, 11], [13, 13]];
    for (const [x, y] of pil) P.px(x, y, R.vit[0]);
  });
}
// kugghjulsrännan (våning 6): en planka som vrids runt ett kugghjul. lage −3…3 = vinkeln i sju steg
export function kuggRanna(lage, spoke = false, f = 0) {
  return gor(`kugg${lage}${spoke}${f}`, 26, 26, (P) => {
    const rp = spoke ? R.rit : R.tra, a = 0.46 * lage / 3, cx = 13, cy = 14, hl = 10.5;
    const jp = spoke ? R.rit : R.jarn;
    // kugghjulet bakom plankan
    klot(P, cx, cy + 1, 5, 5, jp);
    const t = [[0, -6], [6, 0], [0, 6], [-6, 0], [4, -4], [4, 4], [-4, 4], [-4, -4]];
    for (let i = f % 2; i < 8; i += 2) P.rect(cx + t[i][0] - (t[i][0] > 0 ? 1 : 0), cy + 1 + t[i][1] - (t[i][1] > 0 ? 1 : 0), 2, 2, jp[2]);
    planka(P, cx - Math.cos(a) * hl, cy - Math.sin(a) * hl, cx + Math.cos(a) * hl, cy + Math.sin(a) * hl, rp, 3);
    klot(P, cx, cy + 1, 1, 1, spoke ? R.rit : R.koppar);
  });
}
export function sten() {
  return gor('sten', 24, 24, (P) => {
    P.rect(0, 0, 24, 24, R.sten[2]);
    const rader = [[0, 8, 16], [4, 14], [0, 10, 18]];
    for (let r = 0; r < 3; r++) {
      const y = r * 8;
      const fogar = rader[r];
      for (let i = 0; i < fogar.length; i++) {
        const x0 = fogar[i] + 1, x1 = (fogar[i + 1] ?? 24) - 1;
        P.rect(x0, y + 1, x1 - x0, 6, R.sten[1]);
        P.rect(x0, y + 1, x1 - x0, 1, R.sten[0]);
        P.rect(x0, y + 6, x1 - x0, 1, R.sten[3]);
        if (A().hash(x0, y, 3) < 0.5) P.px(x0 + 2, y + 3, R.sten[2]);
      }
    }
  });
}
export function tunnel(ut, nr) {
  return gor(`tunnel${ut}${nr}`, 24, 24, (P) => {
    P.rect(2, 3, 20, 19, R.tra[2]); P.rect(2, 3, 20, 1, R.tra[0]); P.rect(2, 3, 1, 19, R.tra[1]); P.rect(21, 3, 1, 19, R.tra[3]);
    P.ellips(12, 13, 6, 6, H('#2a1c1e'));
    P.ellips(12, 13, 5, 5, H('#3a2a2a'));
    const f = [R.gul[1], R.rod[1], R.bla[1], R.gron[1]][nr % 4];
    P.rect(4, 5, 4, 3, f);
    // pil in (ner i hålet) eller ut
    const pil = ut ? [[12, 15], [11, 14], [13, 14], [12, 16]] : [[12, 11], [11, 10], [13, 10], [12, 12]];
    for (const [x, y] of pil) P.px(x, y, R.vit[0]);
  });
}
export function hink(n = 0) {
  return gor(`hink${n}`, 24, 20, (P) => {
    // en trätratt med kulor i som släpper dem en i taget
    for (let y = 0; y < 12; y++) { const w = 22 - y; P.rect(12 - Math.floor(w / 2), y, w, 1, y === 0 ? R.tra[0] : y < 3 ? R.tra[1] : R.tra[2]); }
    P.rect(9, 12, 6, 5, R.tra[3]);
    P.rect(10, 17, 4, 2, R.jarn[2]);
    P.rect(4, 1, 16, 1, R.tra[3]);
  });
}
export function kopp(f) {
  return gor(`kopp${f}`, 24, 20, (P) => {
    const rp = KULRAMP[f];
    // träspann med en målad färgrand
    P.rect(2, 2, 3, 17, R.tra[1]); P.rect(19, 2, 3, 17, R.tra[2]);
    P.rect(2, 16, 20, 3, R.tra[2]);
    P.rect(2, 2, 3, 1, R.tra[0]); P.rect(19, 2, 3, 1, R.tra[0]);
    P.rect(2, 8, 3, 4, rp[1]); P.rect(19, 8, 3, 4, rp[2]); P.rect(2, 16, 20, 1, rp[1]);
    P.rect(5, 13, 14, 3, H('#5a3a28'));
    P.rect(1, 6, 22, 1, R.jarn[2]); P.rect(1, 14, 22, 1, R.jarn[3]);
  });
}
// stjärnor (10×10)
// full: true = gul, false = tom, 'm' = mästarstjärnan (koppar och guld, rapporten s4)
export function stjarna(full) {
  return gor(`stj${full}`, 11, 11, (P) => {
    const rp = full === 'm' ? [H('#ffd890'), H('#f0a040'), H('#c86a28'), H('#8c3c18')] : full ? R.gul : [H('#e0d4c0'), H('#c8b8a0'), H('#a89880'), H('#887868')];
    const form = ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.#.....#.'];
    form.forEach((rad, y) => [...rad].forEach((c, x) => { if (c === '#') P.px(x + 1, y + 1, y < 3 ? rp[0] : y < 6 ? rp[1] : rp[2]); }));
  });
}

// ================= Bram, bävern (24×30) =================
// lage: 'sta' · 'glad' (armarna upp) · 'peka' · 'tanka'; f: blinkning/gungning
export function bram(lage = 'sta', f = 0) {
  return gor(`bram${lage}${f}`, 28, 32, (P) => {
    const upp = f % 2;
    const by = 1 + (lage === 'glad' ? -1 : 0);
    // svansen (platt, mörk, med rutmönster) bakom
    P.ellips(22, 25, 4, 5, R.svans[1]);
    for (let y = 21; y < 30; y += 2) for (let x = 19; x < 26; x += 2) if (P.get(x, y) >= 0) P.px(x, y, R.svans[2]);
    P.px(21, 21, R.svans[0]);
    // kroppen
    klot(P, 13, 21 + by, 7, 8, R.pals);
    P.ellips(13, 23 + by, 4, 5, R.buk[1]); P.ellips(12, 22 + by, 3, 3, R.buk[0]);
    // fötter
    P.rect(7, 29, 5, 2, R.pals[3]); P.rect(15, 29, 5, 2, R.pals[3]);
    // huvudet
    klot(P, 13, 10 + by, 7, 6, R.pals);
    P.ellips(13, 13 + by, 4, 2, R.buk[0]);
    // öron
    P.ellips(7, 5 + by, 2, 2, R.pals[1]); P.px(7, 5 + by, R.pals[3]);
    P.ellips(19, 5 + by, 2, 2, R.pals[2]); P.px(19, 5 + by, R.pals[3]);
    // ögon (blinkar på f = 3)
    if (f === 3) { P.rect(9, 9 + by, 2, 1, H('#2a1c1e')); P.rect(15, 9 + by, 2, 1, H('#2a1c1e')); }
    else { P.rect(9, 8 + by, 2, 2, H('#2a1c1e')); P.px(9, 8 + by, R.vit[0]); P.rect(15, 8 + by, 2, 2, H('#2a1c1e')); P.px(15, 8 + by, R.vit[0]); }
    // kinder, nos och tänderna
    P.px(8, 11 + by, H('#f09888')); P.px(18, 11 + by, H('#f09888'));
    P.rect(12, 11 + by, 3, 2, H('#3a2622'));
    P.rect(12, 14 + by, 3, 2, R.vit[0]); P.px(13, 15 + by, R.vit[2]);
    // blyertspennan bakom örat
    P.linje(19, 2 + by, 24, -1 + by + 4, R.gul[1]); P.px(24, 3 + by, R.rod[1]); P.px(18, 3 + by, R.tra[4]);
    // armarna och ritningen
    if (lage === 'glad') {
      P.rect(3, 12 + upp, 3, 6, R.pals[1]); P.rect(21, 12 + upp, 3, 6, R.pals[2]);
      P.rect(3, 11 + upp, 3, 2, R.pals[0]); P.rect(21, 11 + upp, 3, 2, R.pals[1]);
    } else if (lage === 'peka') {
      P.rect(19, 17, 6, 3, R.pals[1]); P.rect(24, 16, 2, 2, R.pals[0]);
      P.rect(4, 17, 4, 7, R.rit[2]); P.rect(4, 17, 4, 1, R.rit[0]); P.px(5, 20, R.rit[0]); P.px(6, 19, R.rit[0]);
      P.rect(7, 19, 3, 3, R.pals[1]);
    } else {
      // håller en hoprullad ritning
      P.rect(6, 19, 14, 5, R.rit[2]); P.rect(6, 19, 14, 1, R.rit[0]); P.rect(6, 23, 14, 1, R.rit[3]);
      for (let x = 8; x < 19; x += 3) P.px(x, 21, R.rit[0]);
      P.rect(5, 20, 3, 3, R.pals[1]); P.rect(18, 20, 3, 3, R.pals[2]);
    }
  });
}

// ================= kvarnen (startskärmen) =================
// vattenhjulet: 8 bilder i en full varvsåttondel, radie 22 → 48×48
export function hjul(f, guld = false) {
  return gor(`hjul${f}${guld}`, 50, 50, (P) => {
    const rp = guld ? R.gul : R.tra, cx = 24.5, cy = 24.5, r = 21;
    const a0 = (f / 8) * (Math.PI / 4);
    // ekrar
    for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 4; P.linje(Math.round(cx - Math.cos(a) * r), Math.round(cy - Math.sin(a) * r), Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), rp[2]); }
    // fälgen
    for (let t = 0; t < 360; t += 1.5) { const a = t * Math.PI / 180, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; P.px(x, y, y < cy ? rp[1] : rp[2]); P.px(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), rp[3]); }
    // skovlarna
    for (let i = 0; i < 12; i++) { const a = a0 + i * Math.PI / 6; const x = cx + Math.cos(a) * (r + 1), y = cy + Math.sin(a) * (r + 1); P.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, i % 2 ? rp[1] : rp[0]); }
    klot(P, 24, 24, 4, 4, guld ? R.gul : R.jarn);
  });
}
// en våning i kvarnen (bredd w): trävägg med fönster; klar = fönstren lyser
export function vaning(w, nr, lage, h = 30) {
  return gor(`van${w}_${nr}_${lage}_${h}`, w, h, (P) => {
    const rp = R.tra;
    P.rect(0, 0, w, h, rp[1]);
    for (let y = 0; y < h; y += 5) { P.rect(0, y, w, 1, rp[0]); P.rect(0, y + 4, w, 1, rp[2]); }
    for (let x = 6; x < w; x += 23) P.rect(x, 0, 1, h, rp[3]);
    // ljus från vänster: ljus hörnstolpe till vänster, skuggsida till höger, sel-out-kontur i mörkt trä
    P.rect(1, 0, 2, h, rp[0]); P.rect(w - 4, 0, 3, h, rp[2]); P.rect(w - 2, 0, 1, h, rp[3]);
    P.rect(0, 0, 1, h, rp[4]); P.rect(w - 1, 0, 1, h, rp[4]);
    // bjälke nedtill
    P.rect(0, h - 3, w, 3, rp[3]); P.rect(0, h - 3, w, 1, rp[2]);
    // fönster (högre våningar får höga spröjsade fönster)
    const nf = Math.max(2, Math.floor(w / 46)), fh = Math.max(14, h - 18), fy = Math.round((h - 3 - fh) / 2) - 1;
    for (let i = 0; i < nf; i++) {
      const fx = Math.round((i + 0.5) * w / nf) - 6;
      P.rect(fx, fy, 12, fh, rp[4]);
      const ljus = lage === 'klar' ? R.gul[1] : lage === 'pagar' ? R.gul[0] : H('#3a4a6a');
      P.rect(fx + 1, fy + 1, 10, fh - 2, ljus);
      if (lage === 'klar' || lage === 'pagar') { P.rect(fx + 1, fy + 1, 10, 1, R.vit[0]); P.px(fx + 2, fy + 2, R.vit[0]); }
      else { P.px(fx + 2, fy + 2, H('#6a86b0')); P.px(fx + 3, fy + 3, H('#6a86b0')); }   // himlens reflex i ett mörkt fönster
      P.rect(fx + 6, fy + 1, 1, fh - 2, rp[4]);
      for (let yy = fy + 7; yy < fy + fh - 2; yy += 7) P.rect(fx + 1, yy, 10, 1, rp[4]);
      P.rect(fx - 1, fy + fh, 14, 2, rp[2]);
      if (nr % 2 === 0) { P.rect(fx, fy + fh + 2, 12, 2, R.gras[2]); P.px(fx + 2, fy + fh + 2, R.rod[1]); P.px(fx + 8, fy + fh + 2, R.gul[1]); }
    }
  });
}
export function tak(w) {
  return gor(`tak${w}`, w + 16, 34, (P) => {
    for (let y = 0; y < 28; y++) {
      const half = Math.round(4 + (y / 28) * (w / 2 + 4));
      for (let x = -half; x <= half; x++) {
        const rad = Math.floor(y / 4);
        const c = y % 4 === 0 ? R.tak[0] : (x + rad * 3) % 8 === 0 ? R.tak[3] : R.tak[1];
        P.px((w + 16) / 2 + x, y, c);
      }
    }
    P.rect(0, 28, w + 16, 4, R.tak[2]); P.rect(0, 28, w + 16, 1, R.tak[1]);
    // vindflöjel
    P.rect((w + 16) / 2, 0, 1, 4, R.jarn[2]);
  });
}
export function grund(w) {
  return gor(`grund${w}`, w + 8, 22, (P) => {
    P.rect(0, 0, w + 8, 22, R.sten[2]);
    for (let r = 0; r < 3; r++) for (let x = (r % 2) * 6; x < w + 8; x += 12) {
      P.rect(x + 1, r * 7 + 1, 10, 5, R.sten[1]); P.rect(x + 1, r * 7 + 1, 10, 1, R.sten[0]); P.rect(x + 1, r * 7 + 5, 10, 1, R.sten[3]);
    }
    P.rect(Math.round((w + 8) / 2) - 7, 4, 14, 18, R.tra[3]); P.rect(Math.round((w + 8) / 2) - 6, 5, 12, 17, R.tra[2]);
    P.px(Math.round((w + 8) / 2) + 3, 13, R.gul[1]);
  });
}
// bäcken: en ruta 32×14 som rullar (4 bilder)
export function back(f) {
  return gor(`back${f}`, 32, 14, (P) => {
    P.rect(0, 0, 32, 14, R.vatten[2]);
    P.rect(0, 0, 32, 2, R.vatten[1]);
    P.rect(0, 12, 32, 2, R.vatten[3]);
    for (let i = 0; i < 5; i++) { const x = (i * 7 + f * 2) % 32, y = 3 + (i * 5) % 8; P.rect(x, y, 3, 1, R.vatten[0]); }
    if (f % 2) P.px((f * 9) % 32, 6, R.vit[0]);
  }, false);
}
export function gras(nr) {
  return gor(`gras${nr}`, 16, 16, (P) => {
    P.rect(0, 0, 16, 16, R.gras[2]);
    for (let i = 0; i < 7; i++) { const x = Math.floor(A().hash(i, nr, 1) * 15), y = Math.floor(A().hash(nr, i, 2) * 15); P.px(x, y, i % 2 ? R.gras[1] : R.gras[3]); P.px(x + 1, y, R.gras[1]); }
    if (nr === 1) { P.px(4, 5, R.vit[0]); P.px(11, 11, R.gul[1]); }
    if (nr === 3) P.px(9, 3, H('#ff9ab0'));
  }, false);
}
export function moln(nr) {
  return gor(`moln${nr}`, 34, 12, (P) => {
    P.ellips(10, 7, 8, 4, R.vit[0]); P.ellips(20, 5, 9, 5, R.vit[0]); P.ellips(26, 8, 6, 3, R.vit[1]);
    P.rect(4, 9, 26, 2, R.vit[1]);
  });
}
export function buske(nr) {
  return gor(`buske${nr}`, 18, 12, (P) => {
    klot(P, 6, 7, 5, 4, [R.gras[0], R.gras[1], R.gras[3], R.gras[4]]);
    klot(P, 12, 6, 5, 5, [R.gras[0], R.gras[1], R.gras[3], R.gras[4]]);
    if (nr) { P.px(5, 5, R.rod[1]); P.px(12, 3, R.rod[1]); }
  });
}

// ================= ikoner (16×16, med sel-out) =================
const IK = {
  ledtrad(P) { klot(P, 8, 6, 4, 4, R.gul); P.rect(6, 11, 5, 3, R.jarn[1]); P.rect(6, 12, 5, 1, R.jarn[2]); P.px(6, 4, R.vit[0]); P.rect(7, 14, 3, 1, R.jarn[3]); },
  hus(P) { for (let y = 0; y < 6; y++) P.rect(8 - y - 1, 2 + y, 2 + y * 2, 1, R.tak[y < 2 ? 0 : 1]); P.rect(3, 8, 10, 6, R.tra[1]); P.rect(3, 8, 10, 1, R.tra[0]); P.rect(7, 10, 3, 4, R.tra[3]); P.rect(4, 9, 2, 2, R.gul[1]); },
  kugge(P) { klot(P, 8, 8, 5, 5, R.jarn); for (const [x, y] of [[7, 1], [7, 13], [1, 7], [13, 7], [3, 3], [11, 3], [3, 11], [11, 11]]) P.rect(x, y, 2, 2, R.jarn[2]); P.ellips(8, 8, 2, 2, H('#545c70')); },
  gava(P) { P.rect(2, 6, 12, 8, R.rod[1]); P.rect(2, 6, 12, 1, R.rod[0]); P.rect(2, 4, 12, 3, R.rod[0]); P.rect(7, 4, 2, 10, R.gul[1]); P.rect(2, 9, 12, 1, R.gul[2]); P.px(5, 2, R.gul[1]); P.px(6, 3, R.gul[1]); P.px(10, 2, R.gul[1]); P.px(9, 3, R.gul[1]); },
  butik(P) { P.rect(2, 6, 12, 8, R.tra[1]); P.rect(2, 6, 12, 1, R.tra[0]); for (let x = 4; x < 13; x += 3) P.rect(x, 7, 1, 7, R.tra[3]); P.linje(4, 6, 6, 2, R.tra[3]); P.linje(12, 6, 10, 2, R.tra[3]); P.rect(6, 2, 5, 1, R.tra[3]); klot(P, 6, 4, 1, 1, KULRAMP.R); klot(P, 10, 4, 1, 1, KULRAMP.B); },
  samling(P) { P.rect(3, 4, 10, 10, H('#d8eef8')); P.rect(3, 4, 10, 1, R.vit[0]); P.rect(4, 2, 8, 2, R.tra[2]); klot(P, 6, 11, 2, 2, KULRAMP.R); klot(P, 10, 11, 2, 2, KULRAMP.B); klot(P, 8, 8, 2, 2, KULRAMP.Y); },
  vanner(P) { klot(P, 5, 6, 3, 3, R.pals); klot(P, 11, 6, 3, 3, R.pals); P.rect(2, 10, 6, 4, R.bla[1]); P.rect(8, 10, 6, 4, R.rod[1]); P.px(4, 5, H('#2a1c1e')); P.px(10, 5, H('#2a1c1e')); },
  dagens(P) { P.rect(2, 3, 12, 11, R.vit[0]); P.rect(2, 3, 12, 3, R.rod[1]); P.rect(4, 1, 2, 3, R.jarn[2]); P.rect(10, 1, 2, 3, R.jarn[2]); P.rect(6, 8, 4, 4, R.bla[1]); },
  las(P) { P.rect(4, 7, 8, 7, R.gul[1]); P.rect(4, 7, 8, 1, R.gul[0]); P.rect(5, 3, 1, 4, R.jarn[2]); P.rect(10, 3, 1, 4, R.jarn[2]); P.rect(6, 2, 4, 1, R.jarn[2]); P.rect(7, 9, 2, 3, R.tra[4]); },
  bock(P) { P.linje(3, 8, 6, 11, R.gron[1]); P.linje(3, 9, 6, 12, R.gron[2]); P.linje(6, 11, 12, 4, R.gron[1]); P.linje(6, 12, 12, 5, R.gron[2]); },
  angra(P) { for (let t = -40; t <= 200; t += 8) { const a = t * Math.PI / 180; P.px(8 + Math.cos(a) * 5, 9 - Math.sin(a) * 5, R.vit[0]); P.px(8 + Math.cos(a) * 4, 9 - Math.sin(a) * 4, R.vit[1]); } P.rect(1, 8, 5, 1, R.vit[0]); P.rect(2, 7, 3, 3, R.vit[0]); },
  rensa(P) { P.rect(4, 5, 8, 9, R.jarn[1]); P.rect(4, 5, 8, 1, R.jarn[0]); P.rect(3, 3, 10, 2, R.jarn[2]); P.rect(6, 1, 4, 2, R.jarn[2]); for (let x = 6; x < 11; x += 2) P.rect(x, 7, 1, 6, R.jarn[3]); },
  kor(P) { for (let y = 0; y < 11; y++) { const w = y < 6 ? y : 10 - y; P.rect(5, 3 + y, w + 1, 1, y < 4 ? R.vit[0] : R.vit[1]); } },
  stopp(P) { P.rect(4, 4, 8, 8, R.vit[0]); P.rect(4, 11, 8, 1, R.vit[2]); },
  snabb(P) { for (const bx of [2, 8]) for (let y = 0; y < 9; y++) { const w = y < 5 ? y : 8 - y; P.rect(bx, 4 + y, w + 1, 1, R.vit[0]); } },
  meny(P) { for (const y of [4, 8, 12]) P.rect(3, y - 1, 10, 2, R.vit[0]); },
  fler(P) { P.rect(2, 4, 8, 8, R.bla[1]); P.rect(5, 2, 8, 8, R.rod[1]); P.rect(8, 6, 6, 8, R.gul[1]); P.px(9, 7, R.vit[0]); },
  dela(P) { P.rect(4, 7, 8, 7, R.bla[1]); P.rect(4, 7, 8, 1, R.bla[0]); P.rect(7, 2, 2, 8, R.vit[0]); P.px(6, 3, R.vit[0]); P.px(9, 3, R.vit[0]); P.px(5, 4, R.vit[0]); P.px(10, 4, R.vit[0]); },
  droppe(P) { for (let y = 0; y < 11; y++) { const w = y < 5 ? Math.ceil(y / 2) : Math.round(Math.sqrt(Math.max(0, 25 - (y - 7) * (y - 7)))); P.rect(8 - w, 2 + y, w * 2 + 1, 1, y < 6 ? R.vatten[1] : R.vatten[2]); } P.px(7, 8, R.vit[0]); P.px(7, 9, R.vatten[0]); },
  trofe(P) { P.rect(4, 2, 8, 6, R.gul[1]); P.rect(4, 2, 8, 1, R.gul[0]); P.rect(2, 3, 2, 3, R.gul[2]); P.rect(12, 3, 2, 3, R.gul[2]); P.rect(7, 8, 2, 3, R.gul[2]); P.rect(5, 11, 6, 3, R.tra[2]); P.px(6, 3, R.vit[0]); },
  karta(P) { P.rect(2, 3, 12, 10, R.rit[2]); for (let x = 4; x < 14; x += 3) P.rect(x, 3, 1, 10, R.rit[1]); for (let y = 5; y < 13; y += 3) P.rect(2, y, 12, 1, R.rit[1]); P.rect(2, 3, 12, 1, R.rit[0]); P.linje(4, 11, 11, 5, R.vit[0]); },
  kvarn(P) { P.rect(4, 6, 8, 8, R.tra[1]); for (let y = 0; y < 4; y++) P.rect(8 - y - 1, 2 + y, 2 + y * 2, 1, R.tak[1]); P.rect(7, 10, 2, 4, R.tra[3]); klot(P, 13, 11, 2, 2, R.tra); },
};
export function ikon(namn) {
  return gor('ik_' + namn, 16, 16, (P) => (IK[namn] || IK.las)(P));
}
// delens ikon i lådan (16×16): en liten version av delen
export function delIkon(typ) {
  return gor('di_' + typ, 18, 18, (P) => {
    if (typ === 'ramp') planka(P, 1, 5, 16, 12, R.tra, 3);
    else if (typ === 'tratt') { planka(P, 1, 2, 6, 12, R.koppar, 2); planka(P, 16, 2, 11, 12, R.koppar, 2); }
    else if (typ === 'studs') klot(P, 9, 9, 5, 5, R.gummi);
    else if (typ === 'vaxel') { planka(P, 2, 6, 15, 12, R.tra, 3); klot(P, 9, 9, 1, 1, R.jarn); }
    else if (typ === 'magnet') { planka(P, 1, 12, 16, 12, R.jarn, 3); for (let x = 2; x < 16; x += 5) P.rect(x, 12, 2, 2, R.rod[1]); P.px(12, 6, R.gul[1]); P.px(13, 7, R.gul[1]); P.px(12, 8, R.gul[1]); }
    else if (typ === 'hiss') { P.rect(2, 1, 2, 16, R.tra[3]); P.rect(14, 1, 2, 16, R.tra[3]); P.rect(8, 1, 1, 9, R.jarn[2]); P.rect(5, 10, 8, 2, R.koppar[1]); P.rect(6, 12, 6, 3, R.koppar[2]); P.px(11, 4, R.gul[1]); P.px(12, 5, R.gul[1]); P.px(11, 6, R.gul[1]); }
    else if (typ === 'tunnel') { P.rect(1, 2, 16, 15, R.koppar[2]); P.rect(1, 2, 16, 1, R.koppar[0]); P.ellips(9, 10, 5, 5, H('#2a1c1e')); P.ellips(9, 10, 4, 4, H('#3a2a2a')); P.rect(3, 4, 3, 2, R.gul[1]); }
    else if (typ === 'kugg') { klot(P, 9, 10, 5, 5, R.jarn); for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) P.rect(9 + dx - (dx > 0 ? 1 : 0), 10 + dy - (dy > 0 ? 1 : 0), 2, 2, R.jarn[2]); planka(P, 1, 6, 16, 12, R.tra, 3); }
    else if (typ[0] === 'S') { planka(P, 1, 7, 16, 11, KULRAMP[typ[1]], 3); P.rect(1, 4, 2, 9, R.jarn[2]); P.rect(15, 4, 2, 10, R.jarn[2]); }
  });
}

// appikonen och startbilden: 64×64 bildpunkter på ritningsblått, en ränna med tre kulor ner i en kopp och Bram
export function ikonBild() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const x = c.getContext('2d');
  const hex = (n) => '#' + n.toString(16).padStart(6, '0');
  x.fillStyle = hex(R.rit[2]); x.fillRect(0, 0, 64, 64);
  x.fillStyle = hex(R.rit[1]);
  for (let i = 4; i < 64; i += 10) { x.fillRect(i, 0, 1, 64); x.fillRect(0, i, 64, 1); }
  x.drawImage(ranna(2, true), 6, 4);
  x.drawImage(kula('R'), 10, 4); x.drawImage(kula('B'), 24, 11); x.drawImage(kula('Y'), 38, 18);
  x.drawImage(kula('Y'), 52, 33);
  x.drawImage(kopp('Y'), 38, 42);
  x.drawImage(bram('glad'), 4, 31);
  return c;
}
