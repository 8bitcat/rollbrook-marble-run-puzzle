// Rollbrook – skärmen: duken i heltalsskala, färgerna, ritningsark och knappar, och fingrets tryckytor.
// En bildpunkt i spelet är alltid S×S skärmpixlar, aldrig utjämnad (Drömgården-stilen). Duken är stående och
// 200–260 bildpunkter bred; på iPad blir den bredare men pixlarna är lika stora.
import { text, textW, wrap, LINE } from './font.js';

// ===== färgerna =====
// Ramperna går från ljust till mörkt. Accenterna: natt #23324a, salvia #7a9a6c, grädde #f4ecd8, tegel #d9583b och
// ritningsblått #3f8ccf (bara i ikonen och kulorna). Menyerna är varmt ritpapper med blyertsrutnät i en träram,
// uppnålade på en björkvägg (Drömgården-stilen: pergament, brun kant, ljus överkant, mörk underkant).
const ramp = (namn, ...toner) => Object.fromEntries(toner.map((t, i) => [namn + i, t]));
export const PAL = {
  kontur: '#2a1c1e', ink: '#3a2622', ink2: '#5a3e30', skugga: 'rgba(30,26,20,0.30)',
  natt: '#23324a', natt1: '#2c3e5a', natt2: '#36496a', natt3: '#4a5e80',
  ...ramp('tra', '#e8b878', '#c98e52', '#a46a3a', '#7c4a2a', '#56321e'),
  ...ramp('bjork', '#f6e6c4', '#ead2a0', '#d8b880', '#b8945c', '#8c6a40'),
  ...ramp('pap', '#fff4dc', '#f4ecd8', '#e0c890', '#c8a468', '#9c7a48'),
  ...ramp('rit', '#9cc8ec', '#5aa0dc', '#3f8ccf', '#2f6fae', '#24528a'), ritlinje: '#eadcbc', ritram: '#d8c49a',
  ...ramp('sten', '#d8d0c0', '#b0a898', '#8a8278', '#645e58', '#443e3c'),
  ...ramp('gul', '#fff0a0', '#f6d050', '#d8a030', '#a87020'),
  ...ramp('rod', '#ff9a84', '#e8604c', '#d9583b', '#8c2636'),
  ...ramp('gras', '#a8d65a', '#86c04a', '#67a63e', '#4c8a36', '#386c2e'),
  ...ramp('salv', '#b8d0a8', '#9ab88a', '#7a9a6c', '#5a7a50'),
  ...ramp('vat', '#a8e4f0', '#6cc4e4', '#3e9ad0', '#2a70b0', '#1e4c84'),
  ...ramp('bla', '#b8d8ff', '#5a90dc', '#3d6cb8', '#284a88'),
  ...ramp('lila', '#e0b8f0', '#a874d0', '#7a4ca8', '#52307c'),
  ...ramp('koppar', '#f8c090', '#e08850', '#b86034', '#7c3c24'),
  vit: '#fff8ec', vit1: '#f4ecd8', vit2: '#d8c8ac',
};
// kulorna: [ljus, bas, skugga, mörk] för röd, blå, grön och gul
export const KULFARG = {
  R: ['#ffb4a0', '#e8604c', '#c23e3a', '#8c2636'], B: ['#c8e4ff', '#5a90dc', '#3d6cb8', '#284a88'],
  G: ['#d4f0a0', '#86c04a', '#4c8a36', '#386c2e'], Y: ['#fff4b0', '#f6d050', '#d8a030', '#a87020'],
};

// ===== duken =====
export const cv = document.getElementById('spel');
export const g = cv.getContext('2d');
export const V = { W: 216, H: 420, S: 4, top: 0, bot: 0, kw: 216, kx: 0 };

// Säkra kanterna (notch och hemlinje): ett dolt element i index.html har dem som padding (env(safe-area-inset-*)).
function kanter() {
  const el = document.getElementById('kanter'), st = el ? getComputedStyle(el) : null;
  const k = { top: parseFloat(st?.paddingTop) || 0, bot: parseFloat(st?.paddingBottom) || 0 };
  if (/[?&]notch\b/.test(location.search)) return { top: 59, bot: 34 };          // proven: som en iPhone med notch
  const app = window.Capacitor?.isNativePlatform?.() === true;
  if (app && !k.top && innerHeight > innerWidth * 2) return { top: 50, bot: 30 };   // WebView som inte gav kanterna
  return k;
}
// Största heltalsskala som ger minst 200 bildpunkters bredd och minst 440 i höjd.
function valjSkala(bw, bh) {
  for (let s = Math.max(1, Math.floor(bw / 200)); s > 1; s--) if (bh / s >= 440) return s;
  return 1;
}
export function anpassa() {
  const dpr = window.devicePixelRatio || 1;
  const bw = Math.round(innerWidth * dpr), bh = Math.round(innerHeight * dpr);
  const S = valjSkala(bw, bh);
  Object.assign(V, { S, W: Math.ceil(bw / S), H: Math.ceil(bh / S) });
  cv.width = V.W; cv.height = V.H;
  Object.assign(cv.style, { width: `${(V.W * S) / dpr}px`, height: `${(V.H * S) / dpr}px` });
  g.imageSmoothingEnabled = false;
  const k = kanter(), tillBp = (css) => Math.ceil((css * dpr) / S);
  V.top = tillBp(k.top); V.bot = tillBp(k.bot);
  // menykolumnen: högst 248 bildpunkter bred och centrerad (iPad)
  V.kw = Math.min(V.W, 248); V.kx = (V.W - V.kw) >> 1;
}

// ===== ritverktyg =====
export function rect(x, y, w, h, f) {
  const rw = Math.round(w), rh = Math.round(h);
  if (rw < 1 || rh < 1) return;
  g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), rw, rh);
}
export const px = (x, y, f) => rect(x, y, 1, 1, f);
// en sprite, valfritt spegelvänd i sidled
export function bild(c, x, y, spegel = false) {
  if (!c) return;
  const ix = Math.round(x), iy = Math.round(y);
  if (spegel) { g.save(); g.setTransform(-1, 0, 0, 1, ix + c.width, iy); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, ix, iy);
}
// platt, varm markskugga: en ellips ur kit.js, sparad per storlek
const skuggor = {};
export function skugga(cx, cy, rx, ry = Math.max(1, Math.round(rx * 0.45))) {
  const nyckel = `${rx}/${ry}`;
  if (!skuggor[nyckel]) { const P = window.ARK.Pix(2 * rx + 1, 2 * ry + 1); P.ellips(rx, ry, rx, ry, 0x1e1a14); skuggor[nyckel] = P.canvas(); }
  g.save(); g.globalAlpha = 0.32; g.drawImage(skuggor[nyckel], Math.round(cx - rx), Math.round(cy - ry)); g.restore();
}
const alfa = (a, rita) => { const f = g.globalAlpha; g.globalAlpha = a; rita(); g.globalAlpha = f; };
// en ram: kontur ytterst, fyllning innanför
function ram(x, y, w, h, kant, fyll) { rect(x, y, w, h, kant); rect(x + 1, y + 1, w - 2, h - 2, fyll); }
// en röd knappnål
function nal(x, y) { rect(x, y, 3, 3, PAL.rod3); rect(x, y, 2, 2, PAL.rod1); px(x, y, PAL.rod0); }

// ===== ark =====
// 'rit' = ritpapper i träram med blyertsrutnät och nålar · 'pap' = gräddvitt pappersark · 'mork' = halvgenomskinlig natt
export function panel(x, y, w, h, typ = 'rit') {
  [x, y, w, h] = [x, y, w, h].map(Math.round);
  if (typ === 'mork') {
    alfa(0.84, () => rect(x, y, w, h, PAL.natt));
    rect(x, y, w, 1, PAL.natt3); rect(x, y + h - 1, w, 1, PAL.kontur);
    return;
  }
  alfa(0.3, () => rect(x + 2, y + 3, w, h, '#1e1a14'));
  if (typ === 'rit') {
    // ritpapper: pergament i träram, blyertsrutnät och en tunn ramlinje fyra bildpunkter in
    ram(x, y, w, h, PAL.tra4, PAL.pap1);
    rect(x + 1, y + 1, w - 2, 1, PAL.tra2); rect(x + 1, y + 1, 1, h - 2, PAL.tra2);
    rect(x + 1, y + h - 2, w - 2, 1, PAL.tra3); rect(x + w - 2, y + 1, 1, h - 2, PAL.tra3);
    for (let gx = x + 10; gx < x + w - 3; gx += 8) rect(gx, y + 3, 1, h - 6, PAL.ritlinje);
    for (let gy = y + 10; gy < y + h - 3; gy += 8) rect(x + 3, gy, w - 6, 1, PAL.ritlinje);
    rect(x + 2, y + 2, w - 4, 1, PAL.vit); rect(x + 2, y + h - 4, w - 4, 2, PAL.pap2);
    const [ix, iy, iw, ih] = [x + 4, y + 5, w - 8, h - 10];
    rect(ix, iy, iw, 1, PAL.ritram); rect(ix, iy + ih - 1, iw, 1, PAL.ritram); rect(ix, iy, 1, ih, PAL.ritram); rect(ix + iw - 1, iy, 1, ih, PAL.ritram);
  } else {
    ram(x, y, w, h, PAL.pap3, PAL.pap1);
    rect(x + 1, y + 1, w - 2, 1, PAL.vit); rect(x + 1, y + h - 3, w - 2, 2, PAL.pap2);
  }
  nal(x + 2, y + 2); nal(x + w - 5, y + 2);
}
// rubrikskylten: en björkbräda med två tejpbitar, centrerad kring cx
export function band(cx, y, s, f = PAL.bjork1) {
  const w = textW(s) + 18, x = Math.round(cx - w / 2);
  rect(x + 1, y, w - 2, 15, PAL.kontur); rect(x, y + 1, w, 13, PAL.kontur);
  rect(x + 1, y + 1, w - 2, 13, f);
  rect(x + 2, y + 1, w - 4, 1, PAL.bjork0); rect(x + 1, y + 12, w - 2, 2, PAL.bjork3);
  const adra = Math.min(10, w - 8);
  rect(x + 4, y + 5, adra, 1, PAL.bjork2); rect(x + w - 16, y + 9, adra, 1, PAL.bjork2);
  alfa(0.75, () => { rect(x - 3, y - 2, 7, 5, PAL.vit1); rect(x + w - 4, y - 2, 7, 5, PAL.vit1); });
  text(g, s, cx, y + 3, { align: 'c', color: PAL.ink, shadow: PAL.bjork0 });
}

// ===== knappar =====
// Varje färg: [högdager, yta, läpp, text]. En knapp har en läpp på två bildpunkter som trycks ner när fingret är på den.
const KNAPPFARG = {
  gul: [PAL.gul0, PAL.gul1, PAL.gul3, PAL.ink], gron: [PAL.gras0, PAL.gras2, PAL.gras4, PAL.vit],
  rod: [PAL.rod0, PAL.rod2, PAL.rod3, PAL.vit], bla: [PAL.rit0, PAL.rit2, PAL.rit4, PAL.vit],
  tra: [PAL.bjork0, PAL.bjork2, PAL.bjork4, PAL.ink], gra: [PAL.sten1, PAL.sten2, PAL.sten4, PAL.vit2],
  lila: [PAL.lila0, PAL.lila2, PAL.lila3, PAL.vit],
};
const LAPP = 2;
// ritar själva plattan och svarar med y för ytan (lägre när den är nertryckt)
export function platta(x, y, w, h, farg = 'gul', nere = false) {
  const [hog, yta, lapp] = KNAPPFARG[farg] || KNAPPFARG.gul;
  const x0 = Math.round(x), y0 = Math.round(y) + (nere ? LAPP : 0), ih = h - LAPP, djup = nere ? 0 : LAPP;
  // rundade hörn: konturen är en bildpunkt kortare i varje hörn
  rect(x0 + 1, y0, w - 2, ih + djup, PAL.kontur); rect(x0, y0 + 1, w, ih + djup - 2, PAL.kontur);
  rect(x0 + 1, y0 + 1, w - 2, ih + djup - 2, lapp);
  rect(x0 + 1, y0 + 1, w - 2, ih - 2, yta);
  rect(x0 + 2, y0 + 1, w - 4, 1, hog); rect(x0 + 1, y0 + 2, 1, ih - 4, hog);
  return y0;
}
export function knappRita(x, y, w, h, s, o = {}) {
  const av = !!o.av, farg = av ? 'gra' : o.farg || 'gul';
  const textF = av ? PAL.sten3 : (KNAPPFARG[o.farg || 'gul'] || KNAPPFARG.gul)[3];
  const yta = platta(x, y, w, h, farg, !!o.nere);
  const mittY = yta + Math.round((h - LAPP - 7) / 2) - 1, skugg = av ? null : 'rgba(0,0,0,0.25)';
  if (!o.ikon) { if (s) text(g, s, x + w / 2, mittY, { align: 'c', color: textF, shadow: skugg }); return; }
  const ik = o.ikon, tw = s ? textW(s) + 3 : 0, ix = Math.round(x + (w - ik.width - tw) / 2);
  g.drawImage(ik, ix, Math.round(yta + (h - LAPP - ik.height) / 2));
  if (s) text(g, s, ix + ik.width + 3, mittY, { color: textF, shadow: skugg });
}
// en fyllnadsstapel (del 0–1)
export function stapel(x, y, w, h, del, f = PAL.gul1, bak = PAL.natt) {
  ram(x, y, w, h, PAL.kontur, bak);
  const fylld = Math.round((w - 2) * Math.min(1, Math.max(0, del)));
  if (fylld < 1) return;
  rect(x + 1, y + 1, fylld, h - 2, f);
  if (fylld > 1) rect(x + 1, y + 1, fylld, 1, 'rgba(255,255,255,0.35)');
}
// den röda pricken som säger «här finns något nytt»
export function prick(x, y) {
  rect(x - 1, y - 2, 4, 6, PAL.kontur); rect(x - 2, y - 1, 6, 4, PAL.kontur);
  rect(x - 1, y - 1, 4, 4, PAL.rod1); px(x, y - 1, PAL.rod0);
}
// text som bryts på flera rader; svarar med höjden
export function stycke(s, x, y, maxW, o = {}) {
  const rad = o.lh || LINE, cx = o.align === 'c' ? x + maxW / 2 : x;
  const rader = wrap(s, maxW);
  for (let i = 0; i < rader.length; i++) text(g, rader[i], cx, y + i * rad, o);
  return rader.length * rad;
}
export { text, textW, wrap, LINE };
export const skriv = (s, x, y, o) => text(g, s, x, y, o);

// ===== tryckytorna =====
// Ritkoden lägger till sina ytor varje bildruta (zon). När bildrutan är klar byts listan, och ett tryck träffar den
// yta som ritades sist (överst) under fingret. `nyp` gör små knappar större att träffa än de ser ut.
const Y = { aktiva: [], nya: [] };
export const pek = { ner: false, x: 0, y: 0, x0: 0, y0: 0, t0: 0, zon: null, drag: false, blockerad: false, rullar: false, id: null };
export function zon(id, x, y, w, h, gor, o = {}) {
  Y.nya.push({ id, x, y, w, h, gor, nyp: o.nyp ?? 4, ljud: o.ljud === undefined ? 'tap' : o.ljud });
}
export function zonerKlara() { Y.aktiva = Y.nya; Y.nya = []; }
export const zonAntal = () => Y.nya.length;
// rullande listor: ytor som lagts till sedan `fran` klipps mot [y0, y1); det som blir för litet försvinner
export function klippZoner(fran, y0, y1) {
  const fore = Y.nya.slice(0, fran), efter = [];
  for (const z of Y.nya.slice(fran)) {
    const topp = Math.max(z.y, y0), botten = Math.min(z.y + z.h, y1);
    if (botten - topp >= 4) efter.push({ ...z, y: topp, h: botten - topp, nyp: Math.min(z.nyp, 2) });
  }
  Y.nya = fore.concat(efter);
}
export const nyZon = (id) => Y.nya.find((z) => z.id === id) || null;
export const nyaZonerMed = (pre) => Y.nya.filter((z) => z.gor && z.id.startsWith(pre));
// guiden: en osynlig yta över allt, och sedan bara de ytor som får tryckas
export function baraZon(lista, ovrigt) {
  Y.nya.push({ id: 'guide_block', x: -99, y: -99, w: 9999, h: 9999, gor: ovrigt, nyp: 0, ljud: null });
  if (lista) Y.nya.push(...lista);
}
export const harZon = (id) => Y.aktiva.some((z) => z.id === id);
export const zonAv = (id) => Y.aktiva.find((z) => z.id === id) || null;
const inuti = (z, x, y) => x >= z.x - z.nyp && x < z.x + z.w + z.nyp && y >= z.y - z.nyp && y < z.y + z.h + z.nyp;
const overst = (x, y) => { for (let i = Y.aktiva.length - 1; i >= 0; i--) if (inuti(Y.aktiva[i], x, y)) return Y.aktiva[i]; return null; };

// Fingret: ner → (drag) → upp. Ett tryck räknas när fingret släpps på samma yta som det sattes ner på.
// `sparning` får alla tre händelserna (banskärmens dra-och-släpp).
export function pekskarm({ tryck, ljud, sparning }) {
  const iDuken = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) * V.W) / r.width, y: ((e.clientY - r.top) * V.H) / r.height }; };
  const mitt = (e) => pek.ner && e.pointerId === pek.id;
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = iDuken(e);
    Object.assign(pek, { ner: true, id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, t0: performance.now(), drag: false, rullar: false, zon: overst(p.x, p.y) });
    try { cv.setPointerCapture(e.pointerId); } catch { /* äldre webbläsare */ }
    sparning?.('ner', p);
  }, { passive: false });
  cv.addEventListener('pointermove', (e) => {
    if (!mitt(e)) return;
    const p = iDuken(e);
    pek.x = p.x; pek.y = p.y;
    if (!pek.drag && Math.hypot(p.x - pek.x0, p.y - pek.y0) > 6) pek.drag = true;
    sparning?.('drag', p);
  });
  cv.addEventListener('pointerup', (e) => {
    if (!mitt(e)) return;
    const p = iDuken(e), start = pek.zon;
    pek.ner = false;
    sparning?.('upp', p);
    const z = overst(p.x, p.y);
    if (z && start && z.id === start.id && !pek.blockerad && !pek.rullar) {
      if (z.ljud) ljud?.(z.ljud);
      z.gor?.();
      tryck?.(z.id);
    }
    pek.zon = null; pek.drag = false;
  });
  cv.addEventListener('pointercancel', (e) => { pek.ner = false; pek.zon = null; sparning?.('upp', iDuken(e)); });
}
// en knapp som ritas och blir en tryckyta i samma anrop
export function knapp(id, x, y, w, h, s, gor, o = {}) {
  knappRita(x, y, w, h, s, { ...o, nere: pek.ner && pek.zon?.id === id });
  if (o.av && !o.tryckAv) return;
  zon(id, x, y, w, h, gor, o);
}
