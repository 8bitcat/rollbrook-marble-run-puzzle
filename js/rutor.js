// Rollbrook – alla rutor och menyer, ritade som pergament i träram med mässingshörn.
// En ruta i taget; nästa i kön visas när den förra stängs. main.js ger handlingarna (H).
import { g, V, PAL, rect, px, panel, band, knapp, zon, skriv, stycke, textW, wrap, LINE, prick, pek, zonAntal, klippZoner } from './skarm.js';
import * as RT from './ritning.js';
import { S, spara, ager, harSkal, gavaKlar, taGava, svitNu, idag, banaOppen, vaningOppen, vaningKlar, klaraPaVaning, obegransat, allaVaningar, ladaErbjudande, manadSkal, ANTAL_BANOR } from './lager.js';
import { VANINGAR, PER_VANING, KOP, KOPORDNING, GAVOR, SKAL, SKALORDNING, DELAR } from './data.js';
import { BANOR } from './banor.js';
import { MASTARE } from './mastare.js';
import { T, tal, tid, SPRAKLISTA, SPRAK, sprakNamn, bytSprak, manadNamn } from './sprak.js';

export const R = { namn: null, data: null, ko: [], t0: 0 };
let H = {};
export const handlingar = (h) => { H = h; };
export function visa(namn, data = {}) {
  if (R.namn) { R.ko.push([namn, data]); return; }
  R.namn = namn; R.data = data; R.t0 = performance.now(); H.ljud?.('open');
  H.visad?.(namn, data);
}
export function ovanpa(namn, data = {}) { if (R.namn) R.ko.unshift([R.namn, R.data]); R.namn = null; visa(namn, data); }
export function stang() {
  const var_ = R.namn, d = R.data; R.namn = null; R.data = null;
  H.stangd?.(var_, d);
  const n = R.ko.shift();
  if (n) visa(n[0], n[1]);
}
export const oppen = () => !!R.namn;
const nedrakning = (ms) => { const m = Math.max(0, Math.floor(ms / 60000)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
export const rutaVaxer = () => !!R.namn && performance.now() - R.t0 < 120;

// ---------- byggstenar ----------
// text direkt på ritpapperet: mörkt bläck (vit/vit2 heter så sedan rutorna var blå)
const vit = PAL.ink, vit2 = PAL.ink2, ink = PAL.ink;
function dimma(a = 0.55) { g.globalAlpha = a; rect(0, 0, V.W, V.H, PAL.natt); g.globalAlpha = 1; zon('dimma', 0, 0, V.W, V.H, null, { ljud: null }); }
function ram(w, h, titel, o = {}) {
  dimma(o.dimma ?? 0.55);
  w = Math.min(w, V.W - 12); h = Math.min(h, V.H - V.top - V.bot - 16);
  const x = Math.round((V.W - w) / 2), y = Math.max(V.top + 10, Math.round((V.H - h) / 2) + (o.ner || 0));
  // rutan växer fram på 4 bilder i heltalssteg (rapporten a6); innehållet ritas först när den är full storlek
  const vf = Math.floor((performance.now() - R.t0) / 40);
  if (vf < 3) {
    const sk = [0.55, 0.75, 0.9][vf], vw = Math.round(w * sk), vhh = Math.round(h * sk);
    panel(Math.round(x + (w - vw) / 2), Math.round(y + (h - vhh) / 2), vw, vhh, o.typ || 'rit');
    throw VAXER;
  }
  zon('ram', x, y, w, h, null, { ljud: null, nyp: 0 });
  panel(x, y, w, h, o.typ || 'rit');
  if (titel) band(V.W / 2, y - 7, titel, o.bandFarg);
  if (o.stang !== false) { stangYta = [x + w - 22, y + 6]; }
  return { x, y, w, h, ix: x + 10, iy: y + 16, iw: w - 20 };
}
function kryss(cx, cy) { g.drawImage(RT.krysset(), cx - 4, cy - 4); }
function rulla(x, y, w, h, total) {
  const d = R.data, max = Math.max(0, total - h);
  d.sy = Math.max(0, Math.min(max, d.sy || 0));
  if (max > 0 && pek.ner && pek.drag && pek.x0 >= x && pek.x0 < x + w && pek.y0 >= y && pek.y0 < y + h) {
    if (d.sy0 == null) d.sy0 = d.sy;
    d.sy = Math.max(0, Math.min(max, d.sy0 - (pek.y - pek.y0))); pek.rullar = true;
  } else if (!pek.ner) d.sy0 = null;
  g.save(); g.beginPath(); g.rect(x - 4, y, w + 8, h); g.clip();
  return { dy: -Math.round(d.sy), fran: zonAntal(), x, y, w, h, max };
}
function rullaSlut(r) {
  g.restore();
  klippZoner(r.fran, r.y, r.y + r.h);
  if (r.max > 0) {
    const d = R.data, lh = Math.max(12, Math.round(r.h * r.h / (r.h + r.max))), ly = r.y + Math.round((r.h - lh) * (d.sy / r.max));
    rect(r.x + r.w + 1, r.y, 2, r.h, PAL.pap2); rect(r.x + r.w + 1, ly, 2, lh, PAL.tra2);
  }
}
const LAST = '#d9c7a4';   // låsta lappar: urblekt pergament i stället för grått
// ett pappersark (lapp) på ritningen
function lapp(x, y, w, h, f = PAL.vit) {
  const kant = f === LAST ? PAL.pap3 : f === PAL.gul0 ? PAL.gul3 : PAL.pap4;
  rect(x + 1, y, w - 2, h, kant); rect(x, y + 1, w, h - 2, kant); rect(x + 1, y + 1, w - 2, h - 2, f);
  if (f === LAST) { rect(x + 1, y + 1, w - 2, 1, PAL.pap3); return; }
  rect(x + 1, y + 1, w - 2, 1, PAL.vit); rect(x + 1, y + h - 3, w - 2, 2, f === PAL.gul0 ? PAL.gul1 : PAL.pap1); rect(x + 1, y + h - 2, w - 2, 1, f === PAL.gul0 ? PAL.gul2 : PAL.pap2);
}
function stjarnRad(x, y, n) { for (let i = 0; i < 3; i++) g.drawImage(RT.stjarna(i < n), x + i * 11, y); }

// Stängkrysset registreras om sist, så att det vinner över innehållet under det (det sist registrerade vinner).
// Förr träffade ett tryck mitt på krysset «Ljud», «Svenska» eller första raden i Fler spel (rapporten 19 dec).
let stangYta = null;
const VAXER = { vaxer: true };
export function ritaRuta(t) {
  if (!R.namn) return;
  const f = RUTA[R.namn];
  stangYta = null;
  try { if (f) f(R.data || {}, t); } catch (e) { if (e !== VAXER) throw e; return; }
  if (stangYta) {
    // en egen kvadrat på minst 44 pt runt krysset (räknat om till bildpunkter för den här skärmen), utan nyp,
    // så att klippZoner eller guiden aldrig krymper den
    const s = Math.max(22, Math.ceil((44 * (window.devicePixelRatio || 1)) / V.S));
    const cx = stangYta[0] + 8, cy = stangYta[1] + 7;
    // ritas sist, så att en lista eller en knapp aldrig täcker krysset
    knapp('stang', stangYta[0], stangYta[1], 16, 15, '', () => stang(), { farg: 'rod', ljud: 'close', nyp: 8 }); kryss(cx, cy - 1);
    zon('stang', cx - (s >> 1), cy - (s >> 1), s, s, () => stang(), { ljud: 'close', nyp: 0 });
  }
}

const RUTA = {
  // ===== våningens banor =====
  banval(d, t) {
    const v = d.v || 0, vd = VANINGAR[v], oppen = vaningOppen(v) && !vd.snart;
    const r = ram(236, 266, T(vd.namn));
    let y = r.iy;
    y += stycke(T(vd.text), r.ix + 12, y, r.iw - 24, { color: vit, align: 'c' }) + 6;
    if (vd.snart) {
      g.drawImage(RT.bram('tanka', 0), V.W / 2 - 14, y + 8);
      stycke(T(['Bram is still drawing this floor. It comes in an update.', 'Bram ritar fortfarande på den här våningen. Den kommer i en uppdatering.']), r.ix, y + 48, r.iw, { color: vit, align: 'c' });
      return;
    }
    const cw = Math.floor((r.iw - 4 * 4) / 5), ch = 38;
    for (let i = 0; i < PER_VANING; i++) {
      const nr = v * PER_VANING + i, x = r.ix + (i % 5) * (cw + 4), yy = y + Math.floor(i / 5) * (ch + 5);
      const op = banaOppen(nr), st = S.stjarnor[nr] || 0, id = 'bana' + nr, nere = pek.ner && pek.zon?.id === id;
      lapp(x, yy + (nere ? 1 : 0), cw, ch, !op ? LAST : st ? PAL.pap1 : PAL.pap0);
      if (op) {
        skriv(String(nr + 1), x + cw / 2, yy + 5 + (nere ? 1 : 0), { align: 'c', color: ink, scale: 1 });
        for (let s = 0; s < 3; s++) { const b = RT.stjarna(s < st); g.drawImage(b, x + Math.round(cw / 2 - 16) + s * 11, yy + 20 + (nere ? 1 : 0)); }
        if (!st && Math.floor(t * 2) % 2) prick(x + cw - 4, yy + 2);
        if (S.mastare?.[nr]) g.drawImage(RT.stjarna('m'), x + cw - 12, yy + 2 + (nere ? 1 : 0));
        zon(id, x, yy, cw, ch, () => { stang(); H.spela?.(nr); }, { ljud: 'tap' });
      } else g.drawImage(RT.ikon('las'), x + Math.round(cw / 2 - 8), yy + 11);
    }
    y += 3 * (ch + 5) + 4;
    if (!oppen) {
      stycke(T(['Finish {0} to open this floor, or open every floor now with the Mill Key.', 'Klara {0} för att öppna våningen, eller öppna alla våningar nu med Kvarnnyckeln.'], T(VANINGAR[v - 1].namn)), r.ix, y, r.iw, { color: vit, align: 'c' });
      knapp('banval_nyckel', r.ix, r.y + r.h - 34, r.iw, 24, T(KOP.nyckel.namn) + ' · ' + (H.pris?.('nyckel') || KOP.nyckel.usd), () => ovanpa('erbjudande', { k: 'nyckel' }), { farg: 'gul', ikon: RT.ikon('nyckel') });
    } else skriv(T(['{0} of {1} done', '{0} av {1} klara'], klaraPaVaning(v), PER_VANING), V.W / 2, y, { align: 'c', color: vit2 });
  },

  // ===== en ny del dyker upp =====
  nydel(d) {
    const def = DELAR[d.typ] || {};
    const r = ram(220, 168, T(['New part!', 'Ny del!']), { stang: false });
    lapp(V.W / 2 - 22, r.iy, 44, 34);
    g.drawImage(RT.delIkon(d.typ), V.W / 2 - 9, r.iy + 8);
    skriv(T(def.namn || ['', '']), V.W / 2, r.iy + 42, { align: 'c', color: PAL.rod3 });
    stycke(T(def.text || ['', '']), r.ix, r.iy + 56, r.iw, { color: vit, align: 'c' });
    knapp('nydel_ok', r.ix + 30, r.y + r.h - 32, r.iw - 60, 22, T(['Got it', 'Uppfattat']), () => stang(), { farg: 'gul' });
  },
  // ===== tryck på en del i lådan =====
  delinfo(d) {
    const def = DELAR[d.typ] || {};
    const r = ram(220, 128, T(def.namn || ['', '']));
    lapp(r.ix, r.iy, 34, 30); g.drawImage(RT.delIkon(d.typ), r.ix + 8, r.iy + 6);
    stycke(T(def.text || ['', '']), r.ix + 42, r.iy, r.iw - 56, { color: vit });
    stycke(T(['Drag it from the box onto the board.', 'Dra den från lådan upp på tavlan.']), r.ix, r.y + r.h - 34, r.iw, { color: vit2, align: 'c' });
  },
  mal(d) {
    const par = d.par || 1;
    const r = ram(220, d.mastare ? 168 : 150, T(['Stars', 'Stjärnor']));
    let y = r.iy;
    const hogst = (n) => (n === 1 ? T(['1 part or fewer', '1 del eller färre']) : T(['{0} parts or fewer', '{0} delar eller färre'], n));
    const rader = [[3, hogst(par)], [2, hogst(par + 2)], [1, T(['All marbles in the right cup', 'Alla kulor i rätt kopp'])]];
    if (d.mastare) { g.drawImage(RT.stjarna('m'), r.ix + 11, y); skriv(par - 1 === 1 ? T(['Master: 1 part', 'Mästare: 1 del']) : T(['Master: {0} parts', 'Mästare: {0} delar'], par - 1), r.ix + 40, y + 2, { color: PAL.rod3 }); y += 16; }
    for (const [n, s] of rader) { stjarnRad(r.ix, y, n); skriv(s, r.ix + 40, y + 2, { color: vit }); y += 16; }
    stycke(T(['Every level can be solved without hints. Fixed parts (with a rivet) cannot be moved.', 'Alla banor går att lösa utan ledtrådar. Fasta delar (med en nit) går inte att flytta.']), r.ix, y + 4, r.iw, { color: vit2, align: 'c' });
  },

  // ===== klar bana =====
  vinst(d, t) {
    const res = d.res || {}, n = d.stjarnor || 1;
    // tre stjärnor: «Dela reprisen» (rapporten s3), bara där delningen av filer finns
    const rep = n === 3 && !!H.kanRepris?.(), ex = rep ? 26 : 0;
    const r = ram(226, 222 + ex, d.dagens ? T(['Daily level solved!', 'Dagens bana klar!']) : T(['Level {0} solved!', 'Bana {0} klar!'], (d.nr || 0) + 1), { stang: false });
    const a = (performance.now() - R.t0) / 1000;
    let y = r.iy + 2;
    // stjärnorna kommer en i taget
    for (let i = 0; i < 3; i++) {
      const syns = a > 0.25 + i * 0.3, b = RT.stjarna(syns && i < n);
      const s = syns && i < n && a < 0.55 + i * 0.3 ? 3 : 2;
      const w = b.width * s, x = Math.round(V.W / 2 - 40 + i * 28 - w / 2 + 11), yy = y + (i === 1 ? 0 : 6) + (s === 3 ? -5 : 0);
      g.drawImage(b, x, yy, w, b.height * s);
    }
    y += 32;
    skriv(res.delar === 1 ? T(['1 part used · goal {0}', '1 del · mål {0}'], d.par) : T(['{0} parts used · goal {1}', '{0} delar · mål {1}'], res.delar, d.par), V.W / 2, y, { align: 'c', color: vit });
    y += 12;
    if (d.rekord) { skriv(T(['New best!', 'Nytt rekord!']), V.W / 2, y, { align: 'c', color: PAL.rod3 }); y += 12; }
    if (n < 3 && !d.dagens) { y += stycke(T(['Try with fewer parts for three stars.', 'Prova med färre delar för tre stjärnor.']), r.ix, y, r.iw, { color: vit2, align: 'c' }); }
    else if (d.mastare === 'ny') { const s = T(['Master star!', 'Mästarstjärna!']), w = textW(s) + 14; g.drawImage(RT.stjarna('m'), Math.round(V.W / 2 - w / 2), y - 2); skriv(s, Math.round(V.W / 2 - w / 2) + 14, y, { color: PAL.rod3 }); y += 12; }
    else if (d.mastare === 'kan') { y += stycke(T(['A master solution uses one part fewer. Can you find it?', 'En mästarlösning har en del färre. Hittar du den?']), r.ix, y, r.iw, { color: vit2, align: 'c' }); }
    g.drawImage(RT.bram('glad', Math.floor(t * 4) % 2), V.W / 2 - 14, r.y + r.h - 110 - ex);
    for (let i = 0; i < 20; i++) { const q = ((t * 0.6 + i * 0.37) % 1), x = Math.round(V.W / 2 + Math.sin(i * 2.3) * (30 + q * 80)), yy = Math.round(r.y + q * 120 - 10); rect(x, yy, 2, 2, ['#f6d050', '#e8604c', '#5a90dc', '#86c04a'][i % 4]); }
    const by = r.y + r.h - 64;
    if (rep) knapp('vinst_repris', r.ix, by - 26, r.iw, 22, T(['Share the replay', 'Dela reprisen']), () => H.repris?.(), { farg: 'bla', ikon: RT.ikon('dela') });
    if (d.dagens) {
      knapp('vinst_topp', r.ix, by, r.iw, 24, T(['See the top list', 'Se topplistan']), () => { stang(); H.kvarn?.(); visa('topp'); }, { farg: 'bla', ikon: RT.ikon('trofe') });
    } else if (d.nasta != null) {
      knapp('vinst_nasta', r.ix, by, r.iw, 24, T(['Next level', 'Nästa bana']), () => { stang(); H.spela?.(d.nasta); }, { farg: 'gron', ikon: RT.ikon('kor') });
    } else knapp('vinst_kvarn', r.ix, by, r.iw, 24, T(['To the mill', 'Till kvarnen']), () => { stang(); H.kvarn?.(); }, { farg: 'gron', ikon: RT.ikon('kvarn') });
    const hw = Math.floor((r.iw - 4) / 2);
    knapp('vinst_igen', r.ix, by + 28, hw, 22, T(['Try again', 'Igen']), () => { stang(); H.igen?.(); }, { farg: 'tra', ikon: RT.ikon('angra') });
    knapp('vinst_hem', r.ix + hw + 4, by + 28, hw, 22, T(['Mill', 'Kvarnen']), () => { stang(); H.kvarn?.(); }, { farg: 'tra', ikon: RT.ikon('kvarn') });
  },

  // ===== paus (menyn i banan) =====
  paus() {
    const r = ram(210, 196, T(['Menu', 'Meny']), { stang: false });
    let y = r.iy + 2;
    knapp('fortsatt', r.ix, y, r.iw, 26, T(['Continue', 'Fortsätt']), () => stang(), { farg: 'gron', ikon: RT.ikon('kor') });
    y += 32;
    const hw = r.iw / 2 - 2;
    knapp('p_musik', r.ix, y, hw, 22, T(['Music', 'Musik']) + (S.ljud.musik > 0 ? ' ✓' : ' ✗'), () => H.vaxlaMusik?.(), { farg: 'tra' });
    knapp('p_ljud', r.ix + hw + 4, y, hw, 22, T(['Sound', 'Ljud']) + (S.ljud.ljud > 0 ? ' ✓' : ' ✗'), () => H.vaxlaLjud?.(), { farg: 'tra' });
    y += 28;
    knapp('p_install', r.ix, y, r.iw, 22, T(['Settings', 'Inställningar']), () => ovanpa('install'), { farg: 'tra', ikon: RT.ikon('kugge') });
    y += 28;
    knapp('p_kvarn', r.ix, y, r.iw, 22, T(['Back to the mill', 'Tillbaka till kvarnen']), () => { stang(); H.kvarn?.(); }, { farg: 'bla', ikon: RT.ikon('kvarn') });
    stycke(T(['Your parts stay where you put them.', 'Dina delar ligger kvar där du lade dem.']), r.ix, r.y + r.h - 22, r.iw, { color: vit2, align: 'c' });
  },

  // ===== dagens gåva och svit =====
  gava(d, t) {
    const r = ram(234, 252, T(['Daily gift', 'Dagens gåva']), { bandFarg: PAL.rod0 });
    const dagIdx = S.gava.i % 7, klar = gavaKlar();
    // korten börjar under stängkrysset (rapporten 19 dec: krysset låg över Dag 4)
    const cw = Math.floor((r.iw - 6) / 4), ch = 48, ky = r.iy + 8;
    GAVOR.forEach((gv, i) => {
      const x = r.ix + (i % 4) * (cw + 2) + (i >= 4 ? Math.floor(cw / 2) : 0), y = ky + Math.floor(i / 4) * (ch + 4);
      const idagKort = i === dagIdx;
      lapp(x, y, cw, ch, idagKort && klar ? PAL.gul0 : i < dagIdx ? PAL.pap2 : PAL.pap0);
      skriv(T(['Day {0}', 'Dag {0}'], i + 1), x + cw / 2, y + 4, { align: 'c', color: PAL.ink2 });
      if (gv.skal) g.drawImage(RT.kula('B', gv.skal), Math.round(x + cw / 2 - 4), y + 17);
      else g.drawImage(RT.ikon(gv.stor ? 'gava' : 'ledtrad'), Math.round(x + cw / 2 - 8), y + 14);
      skriv(gv.skal && !S.skal[gv.skal] ? T(['+marble', '+kula']) : `+${gv.ledtradar + (gv.skal ? 2 : 0)}`, x + cw / 2, y + 34, { align: 'c', color: ink });   // har man kulan blir det +2 ledtrådar (taGava)
      if (i < dagIdx) g.drawImage(RT.ikon('bock'), x + cw - 14, y + 1);
      if (idagKort && klar && Math.floor(t * 3) % 2) rect(x, y, cw, 1, PAL.rod1);
    });
    let y = ky + 2 * (ch + 4) + 6;
    const sv = svitNu();
    g.drawImage(RT.ikon('droppe'), r.ix, y - 3);
    skriv((sv === 1 ? T(['1 day in a row', '1 dag i rad']) : T(['{0} days in a row', '{0} dagar i rad'], sv)), r.ix + 18, y + 1, { color: vit });
    y += 14;
    const nasta = [[3, 'stjarna'], [7, 'regnbage']].find(([n]) => S.svit.bast < n);
    if (nasta) { y += stycke(T(['Solve a level {0} days in a row for a new marble. One missed day is forgiven.', 'Klara en bana {0} dagar i rad för en ny kula. En missad dag förlåts.'], nasta[0]), r.ix, y, r.iw - 14, { color: vit2 }); g.drawImage(RT.kula('Y', nasta[1]), r.ix + r.iw - 9, y - 16); }
    knapp('ta_gava', r.ix, r.y + r.h - 36, r.iw, 26, klar ? T(['Open the gift', 'Öppna gåvan']) : T(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { if (!klar) return; const res = taGava(); if (res) H.gava?.(res); }, { farg: klar ? 'rod' : 'gra', av: !klar, ljud: null });
  },

  // ===== butiken =====
  butik() {
    const maxH = V.H - V.top - V.bot - 26;
    const r0w = Math.min(240, V.W - 12), iw = r0w - 20, textB = iw - 80;
    const hojd = (k) => { const p = KOP[k], n = wrap(T(p.text), textB).length; return Math.max(50, 18 + n * LINE + 6 + 8) + (k === 'hela' ? 4 : 0); };
    const not = T(['No ads and no subscriptions. Every level can be solved for free. Packs follow your Apple account; hint pouches are used up.', 'Ingen reklam och inga prenumerationer. Alla banor går att klara gratis. Paketen följer ditt Apple-konto, ledtrådspåsarna förbrukas.']);
    const total = KOPORDNING.reduce((a, k) => a + hojd(k) + 4, 0) + 30 + wrap(not, iw).length * LINE + 4;
    const r = ram(r0w, Math.min(maxH, total + 40), T(['Shop', 'Butik']), { bandFarg: PAL.gul0 });
    skriv(T(['Hints: {0}', 'Ledtrådar: {0}'], obegransat() ? '∞' : S.ledtradar), r.ix, r.iy - 2, { color: vit2 });
    const R2 = rulla(r.ix - 2, r.iy + 10, r.iw + 4, r.h - 36, total);
    let y = r.iy + 10 + R2.dy;
    // lådan överst med nedräkningen så länge startpaketet gäller (rapporten p5)
    const ladaKvar = S.erbj?.lada ? ladaErbjudande() : null;
    const ordning = ladaKvar ? ['lada', ...KOPORDNING.filter((k) => k !== 'lada')] : KOPORDNING;
    for (const k of ordning) {
      const p = KOP[k], ag = ager(k), stor = k === 'hela', h = hojd(k);
      lapp(r.ix - 2, y, r.iw + 4, h, stor ? PAL.gul0 : PAL.pap1);
      g.drawImage(kopIkon(k), r.ix + 2, y + 6);
      skriv(T(p.namn), r.ix + 22, y + 5, { color: ink });
      const tagg = k === 'lada' && ladaKvar ? nedrakning(ladaKvar) : p.basta ? T(['Best value', 'Bäst värde']) : p.popular ? T(['Popular', 'Populärast']) : null;
      if (tagg && !ag) { const w = textW(tagg) + 6; rect(r.ix + r.iw - w, y + 3, w, 10, p.basta || (k === 'lada' && ladaKvar) ? PAL.rod2 : PAL.bla2); skriv(tagg, r.ix + r.iw - w / 2, y + 4, { align: 'c', color: PAL.vit }); }
      stycke(T(p.text), r.ix + 22, y + 17, textB, { color: PAL.ink2 });
      const pris = ag ? T(['Owned', 'Köpt']) : H.pris?.(k) || p.usd;
      // 27 bildpunkter = minst 44 pt vid skala 5 på en 3x-skärm (rapporten 19 dec: förut 33 pt)
      knapp('kop_' + k, r.ix + r.iw - 58, y + h - 31, 58, 27, pris, () => H.kop?.(k), { farg: ag ? 'gra' : 'gron', av: ag, ljud: null, nyp: 8 });
      y += h + 4;
    }
    knapp('aterstall', r.ix, y + 2, r.iw, 20, T(['Restore purchases', 'Återställ köp']), () => H.aterstall?.(), { farg: 'tra' });
    stycke(not, r.ix, y + 28, r.iw, { color: vit2, align: 'c' });
    rullaSlut(R2);
  },

  // ===== kulsamlingen =====
  samling(d, t) {
    // månadens kulor: de man har och den här månadens (rapporten s6)
    const mk = manadSkal(), manad = [...new Set([...Object.keys(S.skal).filter((s) => /^man\d+$/.test(s)), mk])].sort((a, b) => +a.slice(3) - +b.slice(3));
    const lista = [...SKALORDNING, ...manad];
    const info = (s) => (/^man\d+$/.test(s) ? { namn: [T(['{0} marble', '{0}kulan'], manadNamn(+s.slice(3), true)), T(['{0} marble', '{0}kulan'], manadNamn(+s.slice(3), true))], hur: [T(['Daily level in {0}', 'Dagens bana i {0}'], manadNamn(+s.slice(3))), T(['Daily level in {0}', 'Dagens bana i {0}'], manadNamn(+s.slice(3)))] } : SKAL[s]);
    // 15 mönster: rutan rullar när den inte ryms (mästarmönstren kom till i rapporten s4)
    const rh = 46, intro = T(['The colour shows which cup a marble belongs in. The pattern is yours to choose.', 'Färgen visar vilken kopp kulan ska till. Mönstret väljer du själv.']);
    const ty0 = wrap(intro, 236 - 20 - 24).length * LINE, total = ty0 + 2 + Math.ceil(lista.length / 2) * rh;
    const r = ram(236, Math.min(V.H - V.top - V.bot - 26, total + 24), T(['Marble collection', 'Kulsamlingen']), { bandFarg: PAL.bjork1 });
    const R2 = rulla(r.ix - 2, r.iy - 2, r.iw + 4, r.h - 22, total);
    const ty = stycke(intro, r.ix + 12, r.iy - 2 + R2.dy, r.iw - 24, { color: vit2, align: 'c' });
    const cw = Math.floor((r.iw - 4) / 2);
    lista.forEach((s, i) => {
      const x = r.ix + (i % 2) * (cw + 4), y = r.iy + ty + 2 + Math.floor(i / 2) * rh + R2.dy, har = harSkal(s), vald = S.valtSkal === s;
      lapp(x, y, cw, rh - 4, vald ? PAL.gul0 : har ? PAL.pap1 : LAST);
      // kulorna 2×2 och låset till vänster, så att namnet får plats (Clear glass, Stjärnströdd gick förr in i låset)
      if (har) ['R', 'B', 'G', 'Y'].forEach((f, j) => g.drawImage(RT.kula(f, s), x + 4 + (j % 2) * 10, y + 3 + Math.floor(j / 2) * 9));
      else g.drawImage(RT.ikon('las'), x + 4, y + 3);
      const nm = T(info(s).namn), nx = x + 26, nw = cw - 30;
      if (textW(nm) <= nw) skriv(nm, nx, y + 6, { color: ink }); else stycke(nm, nx, y + 2, nw, { color: ink });
      if (!har) stycke(T(info(s).hur), x + 5, y + 19, cw - 10, { color: PAL.ink2 });
      else if (vald) skriv(T(['✓ In use', '✓ Vald']), x + 5, y + 22, { color: PAL.gras4 });
      else skriv(T(['Tap to use', 'Tryck för att välja']), x + 5, y + 22, { color: PAL.ink2 });
      zon('skal_' + s, x, y, cw, rh - 4, () => { if (har) { S.valtSkal = s; spara(); H.ljud?.('tap'); } else if (info(s).hur[0] === 'Builder\'s Box') ovanpa('erbjudande', { k: 'lada' }); else if (s === 'guld') ovanpa('erbjudande', { k: 'guld' }); }, { ljud: null });
    });
    rullaSlut(R2);
  },

  // ===== kompisar =====
  vanner(d) {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 26, 340), T(['Friends', 'Kompisar']));
    const kod = H.minKod?.() || '······';
    skriv(T(['Your friend code', 'Din kompiskod']), V.W / 2, r.iy, { align: 'c', color: vit2 });
    skriv(kod.replace(/(\d{3})(\d{3})/, '$1 $2'), V.W / 2, r.iy + 11, { align: 'c', color: PAL.rod3, scale: 2 });
    const bw = Math.floor(r.iw / 2) - 2;
    knapp('bjud', r.ix, r.iy + 32, bw, 22, T(['Invite', 'Bjud in']), () => H.bjudIn?.(), { farg: 'gron', ikon: RT.ikon('dela') });
    knapp('laggtill', r.ix + bw + 4, r.iy + 32, bw, 22, T(['Add code', 'Lägg till']), () => ovanpa('kod', { s: '' }), { farg: 'tra' });
    let y = r.iy + 62;
    const lista = H.vanLista?.() || [];
    if (!lista.length) y += stycke(T(['No friends yet. Share your code, and you will see who solves the daily level with the fewest parts.', 'Inga kompisar än. Dela din kod, så ser du vem som löser dagens bana med minst delar.']), r.ix, y, r.iw, { color: vit, align: 'c' });
    for (const v of lista.slice(0, 7)) {
      lapp(r.ix - 2, y, r.iw + 4, 20);
      if (v.inne) { rect(r.ix + 2, y + 7, 5, 5, PAL.gras2); px(r.ix + 3, y + 8, PAL.gras0); }
      skriv(v.namn, r.ix + 10, y + 6, { color: ink });
      const s = v.idag ? T(['Daily: {0} parts', 'Dagens: {0} delar'], v.idag.ledtradar) : '—';
      skriv(s, r.ix + r.iw - 2, y + 6, { align: 'r', color: v.idag ? PAL.gras4 : PAL.pap4 });
      y += 22;
    }
    const bek = R.data.bek;
    knapp('nollstall', r.ix + 26, r.y + r.h - 56, r.iw - 52, 16, bek ? T(['Tap again to erase', 'Tryck igen för att radera']) : T(['Reset my friend code', 'Nollställ min kompiskod']), () => { if (!bek) { R.data.bek = true; return; } R.data.bek = false; H.nollstall?.(); }, { farg: bek ? 'rod' : 'gra' });
    knapp('fler_v', r.ix, r.y + r.h - 34, r.iw, 22, T(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => ovanpa('fler'), { farg: 'bla', ikon: RT.ikon('fler') });
  },
  kod(d) {
    const r = ram(200, 240, d.bana ? T(['Track code', 'Bankod']) : T(['Friend code', 'Kompiskod'])); r.iy += 9;   // under stängkrysset
    const s = d.s || '';
    lapp(r.ix, r.iy, r.iw, 22);
    skriv((s + '······'.slice(s.length)).replace(/(.{3})(.{3})/, '$1 $2'), V.W / 2, r.iy + 4, { align: 'c', color: ink, scale: 2 });
    const kw = Math.floor((r.iw - 8) / 3);
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((tk, i) => {
      const x = r.ix + (i % 3) * (kw + 4), y = r.iy + 28 + Math.floor(i / 3) * 26;
      knapp('tk' + tk, x, y, kw, 22, tk, () => {
        if (tk === '<') d.s = s.slice(0, -1);
        else if (tk === 'OK') { if (s.length === 6) { if (d.bana) H.hamtaBana?.(s); else H.laggTill?.(s); stang(); } }
        else if (s.length < 6) d.s = s + tk;
      }, { farg: tk === 'OK' ? (s.length === 6 ? 'gron' : 'gra') : 'tra' });
    });
  },

  // ===== dagens bana och veckans topplista =====
  dagens(d, t) {
    const r = ram(226, 236, T(['Daily level', 'Dagens bana']));
    const gjord = S.dagens.datum === idag() && S.dagens.gjord;
    let y = r.iy;
    y += stycke(T(['The same level for everyone today. Solve it with as few parts as you can. Fewest parts tops the weekly list.', 'Samma bana för alla i dag. Lös den med så få delar du kan. Minst delar hamnar överst i veckans topplista.']), r.ix, y, r.iw - 14, { color: vit }) + 6;
    if (!harSkal('bubbla')) { g.drawImage(RT.kula('R', 'bubbla'), r.ix, y); y += stycke(T(['First solve: the rare Bubbly marble.', 'Första lösningen: den sällsynta Bubbliga kulan.']), r.ix + 14, y, r.iw - 14, { color: PAL.rod3 }) + 4; }
    // månadens kula och dagar i rad (rapporten s6)
    const mk = manadSkal(), mn = manadNamn(+mk.slice(3));
    if (!harSkal(mk)) { g.drawImage(RT.kula('B', mk), r.ix, y); y += stycke(T(['This month: the {0} marble. Solve the daily level to get it.', 'Den här månaden: {0}kulan. Klara dagens bana för att få den.'], mn), r.ix + 14, y, r.iw - 14, { color: PAL.rod3 }) + 4; }
    if (!harSkal('komet')) { const ds = S.dsvit?.sista === idag() || S.dsvit?.sista === idag(Date.now() - 864e5) ? S.dsvit.n : 0; g.drawImage(RT.kula('Y', 'komet'), r.ix, y); y += stycke(T(['Daily levels in a row: {0}/30 for the Comet marble.', 'Dagens bana i rad: {0}/30 för Kometkulan.'], ds), r.ix + 14, y, r.iw - 14, { color: vit2 }) + 4; }
    if (gjord) skriv(T(['Solved today with {0} parts', 'Löst i dag med {0} delar'], S.dagens.delar), V.W / 2, y + 2, { align: 'c', color: PAL.rod3 });
    knapp('dagens_start', r.ix, r.y + r.h - 62, r.iw, 26, gjord ? T(['Play again', 'Spela igen']) : T(['Start', 'Starta']), () => { stang(); H.dagens?.(); }, { farg: 'gron', ikon: RT.ikon('kor') });
    knapp('dagens_topp', r.ix, r.y + r.h - 32, r.iw, 22, T(['Weekly top list', 'Veckans topplista']), () => ovanpa('topp'), { farg: 'bla', ikon: RT.ikon('trofe') });
  },
  topp(d, t) {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 26, 320), T(['Weekly top list', 'Veckans topplista']), { bandFarg: PAL.gul0 });
    const tp = H.topp?.();
    let y = r.iy;
    y += stycke(T(['Best daily level this week. Fewer parts is better.', 'Veckans bästa dagliga bana. Färre delar är bättre.']), r.ix + 4, y, r.iw - 26, { color: vit2, align: 'c' }) + 4;
    if (!tp) skriv(T(['Loading…', 'Hämtar …']), V.W / 2, y + 10, { align: 'c', color: vit2 });
    else {
      for (const e of (tp.topp || []).slice(0, 10)) {
        lapp(r.ix - 2, y, r.iw + 4, 17, e.jag ? PAL.gul0 : PAL.pap1);
        skriv(`${e.plats}.`, r.ix + 2, y + 5, { color: PAL.ink2 });
        skriv(e.namn, r.ix + 18, y + 5, { color: ink });
        skriv(T(['{0} parts · {1} pts', '{0} delar · {1} p'], Math.max(0, Math.round((1000 - e.poang) / 80)), tal(e.poang)), r.ix + r.iw - 2, y + 5, { align: 'r', color: PAL.gras4 });
        y += 18;
      }
      if (!(tp.topp || []).length) y += stycke(T(['Nobody has solved a daily level this week yet. Be the first!', 'Ingen har löst en daglig bana den här veckan än. Bli först!']), r.ix, y, r.iw, { color: vit, align: 'c' });
      if (tp.min) { y += 4; skriv(T(['You: place {0} of {1}', 'Du: plats {0} av {1}'], tp.min.plats, tp.antal), V.W / 2, y, { align: 'c', color: PAL.rod3 }); }
      if (tp.cachad) skriv(T(['(offline)', '(utan nät)']), V.W / 2, r.y + r.h - (H.gcFinns?.() ? 70 : 46), { align: 'c', color: vit2 });
    }
    // Game Center (rapporten s7, från bygge 1.0.1): veckans lista och prestationerna i Apples egen vy
    if (H.gcFinns?.()) {
      const hw = Math.floor((r.iw - 4) / 2), gy = r.y + r.h - 56;
      knapp('topp_gc', r.ix, gy, hw, 20, 'Game Center', () => H.gcVisa?.('vecka'), { farg: 'tra', ikon: RT.ikon('trofe') });
      knapp('topp_pr', r.ix + hw + 4, gy, hw, 20, T(['Achievements', 'Prestationer']), () => H.gcVisa?.('prestationer'), { farg: 'tra', ikon: RT.ikon('bock') });
    }
    knapp('topp_dagens', r.ix, r.y + r.h - 32, r.iw, 22, T(['Play the daily level', 'Spela dagens bana']), () => { stang(); H.dagens?.(); }, { farg: 'gron' });
  },

  // ===== inställningar =====
  install() {
    const r = ram(230, Math.min(V.H - V.top - V.bot - 20, 324), T(['Settings', 'Inställningar'])); r.iy += 9;   // under stängkrysset
    let y = r.iy;
    const bw = Math.floor(r.iw / 2) - 2;
    const rader = [
      [['m', T(['Music', 'Musik']) + (S.ljud.musik > 0 ? ' ✓' : ' ✗'), () => H.vaxlaMusik?.()], ['l', T(['Sound', 'Ljud']) + (S.ljud.ljud > 0 ? ' ✓' : ' ✗'), () => H.vaxlaLjud?.()]],
      [['n', T(['Notifications', 'Notiser']) + (H.notisPa?.() ? ' ✓' : ' ✗'), () => H.vaxlaNotis?.()], ['s', sprakNamn(), () => ovanpa('sprak')]],
      [['g', T(['How to play', 'Så spelar man']), () => { stang(); H.guide?.(); }], ['a', T(['Restore', 'Återställ köp']), () => H.aterstall?.()]],
      [['b', T(['Rate the game', 'Betygsätt']), () => H.betyg?.()], ['f', T(['More games', 'Fler spel']), () => ovanpa('fler')]],
      [['i', T(['Privacy', 'Integritet']), () => H.lank?.('privacy')], ['h', T(['Support', 'Hjälp']), () => H.lank?.('support')]],
    ];
    for (const par of rader) {
      par.forEach(([id, s, f], i) => knapp('in_' + id, r.ix + i * (bw + 4), y, bw, 22, s, f, { farg: id === 'f' ? 'bla' : 'tra' }));
      y += 26;
    }
    y += 4;
    stycke(T(['Rollbrook collects anonymous statistics (no name, no tracking) to make the game better.', 'Rollbrook samlar anonym statistik (inget namn, ingen spårning) för att göra spelet bättre.']), r.ix, y, r.iw, { color: vit2, align: 'c' });
    skriv(H.versionsrad?.() || '', V.W / 2, r.y + r.h - 18, { align: 'c', color: vit2 });
  },
  sprak() {
    const r = ram(230, 50 + Math.ceil(SPRAKLISTA.length / 2) * 22, T(['Language', 'Språk'])); r.iy += 9;   // under stängkrysset
    const bw = Math.floor(r.iw / 2) - 2;
    SPRAKLISTA.forEach(([k, n], i) => knapp('sp_' + k, r.ix + (i % 2) * (bw + 4), r.iy + Math.floor(i / 2) * 22, bw, 20, n, () => bytSprak(k), { farg: k === SPRAK ? 'gul' : 'tra' }));
  },
  fler() {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 26, 340), T(['More games', 'Fler spel'])); r.iy += 9;   // under stängkrysset
    const lista = H.flerLista?.() || [];
    if (!lista.length) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, r.iy + 10, { align: 'c', color: vit2 }); return; }
    const per = Math.floor((r.h - 38) / 26);
    lista.slice(0, per).forEach((a, i) => {
      const y = r.iy + i * 26;
      lapp(r.ix - 2, y, r.iw + 4, 24);
      if (a.bild?.complete && a.bild.naturalWidth) g.drawImage(a.bild, r.ix, y + 2, 20, 20); else rect(r.ix, y + 2, 20, 20, PAL.pap3);
      skriv(a.namn.length > 26 ? a.namn.slice(0, 25) + '…' : a.namn, r.ix + 26, y + 8, { color: ink });
      zon('fler_' + i, r.ix - 2, y, r.iw + 4, 24, () => H.oppnaApp?.(a));
    });
  },

  // ===== erbjudanden =====
  erbjudande(d) {
    const k = d.k, p = KOP[k];
    // hur långt ledtrådarna räcker (rapporten m4) och, när de är slut, att gåvan har fler (rapporten p2)
    const extra = [];
    if (RACKER[k]) extra.push(T(['Enough for about {0} tricky levels.', 'Räcker till ungefär {0} kluriga banor.'], RACKER[k]));
    if (d.slut) {
      const gv = GAVOR[S.gava.i % 7], n = gv.skal && !S.skal[gv.skal] ? 0 : gv.ledtradar + (gv.skal ? 2 : 0);
      if (n > 0) extra.push(gavaKlar() ? T(['Or open today\'s gift in the mill: it has free hints.', 'Eller öppna dagens gåva i kvarnen: där finns gratis ledtrådar.']) : T(['Or wait: Bram has free hints for you tomorrow.', 'Eller vänta: Bram har gratis ledtrådar åt dig i morgon.']));
    }
    const rader = wrap(T(p.text), 204).length + extra.reduce((a, e) => a + wrap(e, 204).length, 0) + (extra.length ? 1 : 0);
    const r = ram(224, 150 + rader * LINE + (d.kvar ? 12 : 0), T(['Special offer', 'Erbjudande']), { bandFarg: PAL.rod0 });
    // det man får, sak för sak i egna lappar (rapporten 19 dec: förut bara en ikon på 16 bildpunkter)
    const saker = INNEHALL[k] || [['ikon', 'ledtrad', '']];
    const cw = 34, n = saker.length, x0 = Math.round(V.W / 2 - (n * cw + (n - 1) * 4) / 2);
    saker.forEach(([typ, vad, txt], i) => {
      const x = x0 + i * (cw + 4), y = r.iy;
      lapp(x, y, cw, 36, PAL.pap0);
      if (typ === 'kulor') vad.forEach((s, j) => g.drawImage(RT.kula('RBGY'[j], s), x + 7 + (j % 2) * 11, y + 4 + (j >> 1) * 10));
      else if (typ === 'kula') g.drawImage(RT.kula(vad === 'guld' ? 'Y' : 'B', vad), x + 13, y + 9);
      else g.drawImage(RT.ikon(vad), x + 9, y + 5);
      if (txt) skriv(txt, x + cw / 2, y + 24, { align: 'c', color: ink });
    });
    skriv(T(p.namn), V.W / 2, r.iy + 42, { align: 'c', color: PAL.rod3 });
    let ty = r.iy + 55 + stycke(T(p.text), r.ix, r.iy + 55, r.iw, { color: vit, align: 'c' }) + (extra.length ? 4 : 0);
    for (const e of extra) ty += stycke(e, r.ix, ty, r.iw, { color: PAL.gras4, align: 'c' });
    if (d.kvar) skriv(T(['Offer ends in {0}', 'Erbjudandet slutar om {0}'], tid(d.kvar() / 60000)), V.W / 2, r.y + r.h - 72, { align: 'c', color: PAL.rod3 });
    knapp('erbj_kop', r.ix, r.y + r.h - 60, r.iw, 24, ager(k) ? T(['Owned', 'Köpt']) : H.pris?.(k) || p.usd, () => H.kop?.(k), { farg: 'gron', av: ager(k), ljud: null });
    knapp('erbj_nej', r.ix, r.y + r.h - 32, r.iw, 20, T(['Not now', 'Inte nu']), () => stang(), { farg: 'tra' });
  },
  bramhjalp() {
    const r = ram(224, 150, T(['Need a hand?', 'Behöver du hjälp?']), { stang: false, bandFarg: PAL.gul0 });
    g.drawImage(RT.bram('peka', 0), V.W / 2 - 14, r.iy - 4);
    stycke(T(['That one is tricky! I can show you where one part goes. It is free.', 'Den här är klurig! Jag kan visa var en del ska ligga. Det är gratis.']), r.ix, r.iy + 32, r.iw, { color: vit, align: 'c' });
    knapp('hjalp_ja', r.ix, r.y + r.h - 58, r.iw, 24, T(['Show me a part', 'Visa en del']), () => { stang(); H.bramHjalp?.(); }, { farg: 'gron', ikon: RT.ikon('ledtrad') });
    knapp('hjalp_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['I\'ll try myself', 'Jag försöker själv']), () => stang(), { farg: 'tra' });
  },
  notis() {
    const r = ram(224, 176, T(['Notifications?', 'Notiser?']), { stang: false });
    g.drawImage(RT.bram('peka', 0), V.W / 2 - 14, r.iy - 4);
    stycke(T(['Want a note when the daily level opens and your gift is ready? Friends can also cheer you on.', 'Vill du få veta när dagens bana öppnar och gåvan väntar? Kompisar kan också heja på dig.']), r.ix, r.iy + 32, r.iw, { color: vit, align: 'c' });
    knapp('notis_ja', r.ix, r.y + r.h - 58, r.iw, 24, T(['Yes please', 'Ja tack']), () => { stang(); H.notisJa?.(); }, { farg: 'gron' });
    knapp('notis_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), () => { stang(); H.notisNej?.(); }, { farg: 'tra' });
  },
  beloning(d, t) {
    const r = ram(214, 150, d.titel || T(['Reward!', 'Belöning!']), { stang: false, bandFarg: PAL.gul0 });
    const ik = d.bild || RT.ikon(d.ikon || 'gava');
    const s = ik.width <= 9 ? 3 : 1;
    g.drawImage(ik, Math.round(V.W / 2 - ik.width * s / 2), r.iy + 2, ik.width * s, ik.height * s);
    stycke(d.text || '', r.ix, r.iy + ik.height * s + 8, r.iw, { color: vit, align: 'c' });
    for (let i = 0; i < 24; i++) { const a = ((t * 0.5 + i * 0.37) % 1), x = Math.round(V.W / 2 + Math.sin(i * 2.3) * (40 + a * 70)), y = Math.round(r.y + a * 90 - 20); rect(x, y, 2, 2, ['#f6d050', '#e8604c', '#5a90dc', '#86c04a'][i % 4]); }
    knapp('ok_bel', r.ix + 30, r.y + r.h - 30, r.iw - 60, 20, T(['Nice!', 'Toppen!']), () => stang(), { farg: 'gul' });
  },
  info(d) {
    const r = ram(210, 124, d.titel || '', { stang: false });
    stycke(d.text || '', r.ix, r.iy + 2, r.iw, { color: vit, align: 'c' });
    knapp('ok_info', r.ix + 30, r.y + r.h - 30, r.iw - 60, 20, 'OK', () => stang(), { farg: 'gul' });
  },
};

// ungefär hur många kluriga banor ledtrådarna räcker till (1–2 ledtrådar per bana där man kör fast)
const RACKER = { pase: 3, lada: 5, nyckel: 8 };
// innehållet i varje köp, som bilder i erbjudandet: [typ, vad, kort text]
const INNEHALL = {
  pase: [['ikon', 'ledtrad', '+5']],
  lada: [['ikon', 'ledtrad', '+10'], ['kula', 'virvel', ''], ['kula', 'kattoga', '']],
  nyckel: [['ikon', 'kvarn', '1-6'], ['ikon', 'ledtrad', '+15']],
  hela: [['ikon', 'kvarn', '1-6'], ['ikon', 'ledtrad', '∞'], ['kulor', ['virvel', 'kattoga', 'stjarna', 'regnbage'], '']],
  guld: [['ikon', 'kvarn', '1-6'], ['ikon', 'ledtrad', '∞'], ['kulor', ['virvel', 'kattoga', 'stjarna', 'regnbage'], ''], ['kula', 'guld', '']],
};
function kopIkon(k) {
  return k === 'hela' ? RT.ikon('kvarn') : k === 'guld' ? RT.ikon('trofe') : k === 'nyckel' ? RT.ikon('nyckel') : k === 'lada' ? RT.ikon('butik') : RT.ikon('ledtrad');
}
export { BANOR, ANTAL_BANOR, vaningKlar, allaVaningar };
