// Rollbrook – alla rutor och menyer, ritade i spelets eget formspråk (pergament i träram, jordpaneler i grottan).
// En ruta i taget; nästa i kön visas när den förra stängs. main.js ger handlingarna (H) så att modulerna inte
// importerar varandra i cirkel.
import { g, V, PAL, rect, px, panel, band, knapp, knappRita, zon, skriv, stycke, textW, wrap, LINE, stapel, prick, pek, zonAntal, klippZoner } from './skarm.js';
import * as RT from './ritning.js';
import { S, spara, ager, kostStuga, kostKok, kostBorr, byggStuga, kopKok, kopBorr, bodInne, bodTak, bodTakt, bodSkorda, harBorr, harLampa, harBagge, startlager, gavaKlar, taGava, svitNu, svitBonus, idag, upplast } from './lager.js';
import { STUGOR, KOK, BORRAR, BORRSTEG, LAMPOR, BAGGAR, VAPEN, EGEN, KOP, KOPORDNING, GAVOR, LAGER, MILJO, ANTAL_LAGER, STARTLAGER } from './data.js';
import { D, valj, dagensOrdning, dagNr } from './dyk.js';
import { T, tal, tid, SPRAKLISTA, SPRAK, sprakNamn, bytSprak } from './sprak.js';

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
  const var_ = R.namn; R.namn = null; R.data = null;
  H.stangd?.(var_);
  const n = R.ko.shift();
  if (n) visa(n[0], n[1]);
}
export const oppen = () => !!R.namn;

// ---------- byggstenar ----------
function dimma(a = 0.55) { g.globalAlpha = a; rect(0, 0, V.W, V.H, PAL.natt); g.globalAlpha = 1; zon('dimma', 0, 0, V.W, V.H, null, { ljud: null }); }
function ram(w, h, titel, o = {}) {
  dimma(o.dimma ?? 0.55);
  w = Math.min(w, V.W - 12); h = Math.min(h, V.H - V.top - V.bot - 12);
  const x = Math.round((V.W - w) / 2), y = Math.max(V.top + 8, Math.round((V.H - h) / 2) + (o.ner || 0));
  zon('ram', x, y, w, h, null, { ljud: null, nyp: 0 });
  panel(x, y, w, h, o.typ || 'pap');
  if (titel) band(V.W / 2, y - 6, titel, o.bandFarg);
  if (o.stang !== false) { knapp('stang', x + w - 21, y + 5, 16, 15, '', () => stang(), { farg: 'rod', ljud: 'close', nyp: 8 }); rect(x + w - 16, y + 9, 1, 1, PAL.vit); xKryss(x + w - 13, y + 11); }
  return { x, y, w, h, ix: x + 10, iy: y + 14, iw: w - 20 };
}
function xKryss(cx, cy) { for (let i = -2; i <= 2; i++) { px(cx + i, cy + i, PAL.vit); px(cx + i, cy - i, PAL.vit); } }
const ink = PAL.ink, ink2 = PAL.ink2;
function pips(x, y, n, max = 5, f = PAL.gul1) { for (let i = 0; i < max; i++) { rect(x + i * 6, y, 5, 5, PAL.kontur); rect(x + i * 6 + 1, y + 1, 3, 3, i < n ? f : PAL.sten1); } }
// en rullande yta: dra med fingret. rulla() före innehållet (→ förskjutning), rullaSlut() efter.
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
  if (r.max > 0) {   // rullningslist och en skugga som visar att det finns mer
    const d = R.data, lh = Math.max(12, Math.round(r.h * r.h / (r.h + r.max))), ly = r.y + Math.round((r.h - lh) * (d.sy / r.max));
    rect(r.x + r.w + 3, r.y, 2, r.h, PAL.pap2); rect(r.x + r.w + 3, ly, 2, lh, PAL.tra2);
    if (d.sy < r.max) { g.globalAlpha = 0.5; rect(r.x - 2, r.y + r.h - 3, r.w + 4, 3, PAL.pap3); g.globalAlpha = 1; }
  }
}
function rad(x, y, w, h, nere = false) { rect(x, y, w, h, nere ? PAL.pap2 : PAL.pap1); rect(x, y, w, 1, PAL.pap3); rect(x, y + h - 1, w, 1, PAL.pap3); }

// ---------- ritningen ----------
export function ritaRuta(t) {
  if (!R.namn) return;
  const f = RUTA[R.namn];
  if (f) f(R.data || {}, t);
}

const RUTA = {
  // ===== före dykningen: startlager, borr, lampa, skalbagge =====
  forbered(d) {
    const r = ram(236, 262, T(['Get ready', 'Gör dig redo']));
    let y = r.iy;
    skriv(T(['Start at layer', 'Börja på lager']), r.ix, y, { color: ink2 });
    y += 11;
    const sl = startlager();
    if (!sl.includes(S.val.start)) S.val.start = 1;
    STARTLAGER.forEach((l, i) => {
      const ok = sl.includes(l), bw = Math.floor((r.iw - 6) / 4), x = r.ix + i * (bw + 2);
      knapp('start' + l, x, y, bw, 20, ok ? String(l) : '', () => { S.val.start = l; spara(); }, { farg: S.val.start === l ? 'gul' : 'tra', av: !ok, ikon: ok ? null : RT.ikon('las') });
    });
    y += 26;
    const rader = [
      ['borr', T(['Drill', 'Borr']), Object.keys(BORRAR).filter(harBorr), BORRAR, RT.ikon('borr')],
      ['lampa', T(['Lamp', 'Lampa']), Object.keys(LAMPOR).filter(harLampa), LAMPOR, RT.ikon('lampa')],
      ['bagge', T(['Beetle', 'Skalbagge']), Object.keys(BAGGAR).filter(harBagge), BAGGAR, null],
    ];
    for (const [k, rub, lista, def, ik] of rader) {
      if (!lista.includes(S.val[k])) S.val[k] = lista[0];
      rad(r.ix - 2, y, r.iw + 4, 44);
      skriv(rub, r.ix + 2, y + 3, { color: ink2 });
      const val = S.val[k], i = lista.indexOf(val);
      if (k === 'bagge') { if (val !== 'ingen') g.drawImage(RT.bagge(val, Math.floor(performance.now() / 300) % 2), r.ix + 4, y + 18); }
      else g.drawImage(ik, r.ix + 2, y + 16);
      skriv(T(def[val].namn), r.ix + 22, y + 15, { color: ink });
      skriv(T(def[val].text), r.ix + 22, y + 27, { color: ink2 });
      skriv(`${i + 1}/${lista.length}`, r.ix + r.iw - 4, y + 3, { align: 'r', color: PAL.pap4 });
      if (lista.length > 1) {
        knapp('bak_' + k, r.ix + r.iw - 44, y + 13, 20, 18, '<', () => { S.val[k] = lista[(i - 1 + lista.length) % lista.length]; spara(); }, { farg: 'tra' });
        knapp('fram_' + k, r.ix + r.iw - 22, y + 13, 20, 18, '>', () => { S.val[k] = lista[(i + 1) % lista.length]; spara(); }, { farg: 'tra' });
      }
      y += 48;
    }
    knapp('dyk_start', r.ix, r.y + r.h - 40, r.iw, 28, T(['DIG!', 'GRÄV!']), () => { stang(); H.dyk?.({ lager: S.val.start }); }, { farg: 'gul', ljud: 'grav' });
  },

  // ===== ny nivå: välj en uppgradering =====
  val(d, t) {
    const alt = D.val || [], n = alt.length, kh = 46;
    const r = ram(232, 22 + n * (kh + 4) + 2, T(['Level up! Pick one', 'Ny nivå! Välj en']), { stang: false, dimma: 0.45, typ: 'jord' });
    alt.forEach((a, i) => {
      const y = r.iy + 4 + i * (kh + 4), id = 'kort' + i, nere = pek.ner && pek.zon?.id === id;
      const def = a.slag === 'vapen' ? VAPEN[a.k] : a.slag === 'egen' ? EGEN[a.k] : null;
      rect(r.ix - 2, y + (nere ? 1 : 0), r.iw + 4, kh, PAL.kontur);
      rect(r.ix - 1, y + 1 + (nere ? 1 : 0), r.iw + 2, kh - 2, a.n === 1 ? PAL.pap0 : PAL.pap1);
      rect(r.ix - 1, y + 1 + (nere ? 1 : 0), r.iw + 2, 1, PAL.vit);
      const yy = y + (nere ? 1 : 0);
      g.drawImage(RT.ikon(def ? a.k : a.k === 'mat' ? 'hjarta' : 'glimmer'), r.ix + 4, yy + 6);
      const namn = def ? T(def.namn) : a.k === 'mat' ? T(['Mushroom snack', 'Svampmellanmål']) : T(['Glimmer pouch', 'Glimmerpung']);
      skriv(namn, r.ix + 22, yy + 5, { color: ink });
      const tagg = !def ? '' : a.n === 1 ? T(['New!', 'Ny!']) : T(['Level {0}', 'Nivå {0}'], a.n);
      skriv(tagg, r.ix + r.iw - 2, yy + 5, { align: 'r', color: a.n === 1 ? PAL.rod2 : PAL.gras3 });
      const txt = def ? T(def.text) : a.k === 'mat' ? T(['Heals 30% health.', 'Läker 30 % hälsa.']) : T(['+30 glimmer.', '+30 glimmer.']);
      stycke(txt, r.ix + 22, yy + 17, r.iw - 26, { color: ink2 });
      if (def) pips(r.ix + 3, yy + 30, a.n, 5);
      zon(id, r.ix - 2, y, r.iw + 4, kh, () => { valj(i); stang(); }, { ljud: 'valt' });
    });
  },

  // ===== vakten besegrad: djupare eller hem =====
  djup(d) {
    const L = d.lager, sista = L >= ANTAL_LAGER;
    const r = ram(230, 150, T(['Guardian defeated!', 'Vakten besegrad!']), { stang: false, typ: 'jord' });
    stycke(sista ? T(['You reached the glowing core! Pim is the bravest digger in Rollbrook.', 'Du nådde den glödande kärnan! Pim är den modigaste grävaren i Rollbrook.']) : T(['Layer {0} is safe. Dig deeper for more glimmer, or head home with what you found.', 'Lager {0} är tryggt. Gräv djupare efter mer glimmer, eller vänd hem med fynden.'], L), r.ix, r.iy + 2, r.iw, { color: PAL.vit1 });
    const by = r.y + r.h - 64;
    if (!sista) knapp('djupare', r.ix, by, r.iw, 26, T(['Dig deeper: layer {0}', 'Gräv djupare: lager {0}'], L + 1), () => { stang(); H.djupare?.(); }, { farg: 'gul', ljud: 'grav' });
    knapp('hem', r.ix, by + 30, r.iw, 24, T(['Head home with {0} glimmer', 'Vänd hem med {0} glimmer'], tal(D.fynd * (sista ? 1.5 : 1))), () => { stang(); H.hem?.(true, sista); }, { farg: sista ? 'gul' : 'tra' });
  },

  // ===== resultatet =====
  slut(d) {
    const res = d.res || {};
    const titel = res.karnan ? T(['The core!', 'Kärnan!']) : res.hemma ? T(['Home again!', 'Hemma igen!']) : T(['Pim fled home', 'Pim flydde hem']);
    const r = ram(230, 214, titel, { stang: false });
    let y = r.iy + 2;
    if (!res.hemma) { y += stycke(T(['The critters got too close, so Pim scurried home and dropped some glimmer on the way.', 'Krypen kom för nära, så Pim skuttade hem och tappade lite glimmer på vägen.']), r.ix, y, r.iw, { color: ink2 }) + 4; }
    const rader = [
      [T(['Deepest layer', 'Djupaste lager']), String(res.lager)],
      [T(['Time', 'Tid']), tid(res.tid)],
      [T(['Critters', 'Kryp']), tal(res.kryp)],
      [T(['Level', 'Nivå']), String(res.niva)],
    ];
    for (const [a, b] of rader) { skriv(a, r.ix, y, { color: ink2 }); skriv(b, r.ix + r.iw, y, { align: 'r', color: ink }); y += 12; }
    y += 4;
    rect(r.ix, y, r.iw, 24, PAL.pap1); rect(r.ix, y, r.iw, 1, PAL.pap3);
    g.drawImage(RT.ikon('glimmer'), r.ix + 4, y + 5);
    skriv(`+${tal(res.glimmer)}`, r.ix + 22, y + 8, { color: PAL.gul3 });
    if (res.tappat) skriv(T(['dropped {0}', 'tappade {0}'], tal(res.tappat)), r.ix + r.iw - 4, y + 8, { align: 'r', color: PAL.rod2 });
    y += 30;
    if (d.rekord) { skriv(T(['New record!', 'Nytt rekord!']), V.W / 2, y, { align: 'c', color: PAL.rod2 }); y += 12; }
    knapp('tillbyn', r.ix, r.y + r.h - 38, r.iw, 26, T(['Back to the village', 'Till byn']), () => { stang(); H.tillByn?.(); }, { farg: 'gul' });
  },

  // ===== paus =====
  paus() {
    const r = ram(210, 180, T(['Paused', 'Paus']), { typ: 'jord', stang: false });
    let y = r.iy + 4;
    knapp('fortsatt', r.ix, y, r.iw, 26, T(['Continue', 'Fortsätt']), () => { stang(); H.fortsatt?.(); }, { farg: 'gul' });
    y += 32;
    knapp('p_musik', r.ix, y, r.iw / 2 - 2, 22, T(['Music', 'Musik']) + (S.ljud.musik > 0 ? ' ✓' : ' ✗'), () => H.vaxlaMusik?.(), { farg: 'tra' });
    knapp('p_ljud', r.ix + r.iw / 2 + 2, y, r.iw / 2 - 2, 22, T(['Sound', 'Ljud']) + (S.ljud.ljud > 0 ? ' ✓' : ' ✗'), () => H.vaxlaLjud?.(), { farg: 'tra' });
    y += 30;
    stycke(T(['Giving up means fleeing home and keeping 60% of the glimmer.', 'Att ge upp betyder att fly hem och behålla 60 % av glimret.']), r.ix, y, r.iw, { color: PAL.vit2 });
    knapp('geupp', r.ix, r.y + r.h - 36, r.iw, 24, T(['Give up and flee home', 'Ge upp och fly hem']), () => { stang(); H.geUpp?.(); }, { farg: 'rod' });
  },

  // ===== stugorna =====
  stuga(d, t) {
    const k = d.k, byggd = S.stugor[k] > 0, def = STUGOR[k];
    if (!byggd) {
      const c = kostStuga(k), r = ram(220, 170, T(def.namn));
      g.drawImage(RT.stuga(k, 1), Math.round(V.W / 2 - 32), r.iy);
      stycke(T(def.text), r.ix, r.iy + 58, r.iw, { color: ink2, align: 'c' });
      knapp('bygg', r.ix, r.y + r.h - 36, r.iw, 26, T(['Build for {0}', 'Bygg för {0}'], tal(c)), () => { if (byggStuga(k)) H.byggt?.(k); else H.saknas?.(); }, { farg: S.glimmer >= c ? 'gron' : 'gra', ikon: RT.ikon('glimmer'), ljud: null });
      return;
    }
    if (k === 'kok') return kok();
    if (k === 'bod') return bod(t);
    if (k === 'smedja') return smedja();
    if (k === 'stall') return stall();
  },

  // ===== butiken =====
  butik() {
    const maxH = V.H - V.top - V.bot - 24, tw = 0;
    const r0w = Math.min(240, V.W - 12), iw = r0w - 20, textB = iw - 84;
    // radernas höjd efter hur många rader texten blir
    const hojd = (k) => { const p = KOP[k], n = wrap(T(p.text), textB).length; return Math.max(p.forbruk ? 34 : 44, 18 + n * LINE + 4) + (k === 'allt' ? 4 : 0); };
    const not = T(['No subscriptions. Bundles follow your Apple account; glimmer packs are used up. The whole cave can be beaten for free.', 'Inga prenumerationer. Paketen följer ditt Apple-konto, glimmerpaketen förbrukas. Hela grottan går att klara gratis.']);
    const total = KOPORDNING.reduce((a, k) => a + hojd(k) + 4, 0) + 26 + wrap(not, iw).length * LINE + 4;
    const r = ram(r0w, Math.min(maxH, total + 32), T(['Shop', 'Butik']), { bandFarg: PAL.rod2 });
    const R2 = rulla(r.ix - 2, r.iy + 8, r.iw + 4, r.h - 32, total);
    let y = r.iy + 8 + R2.dy;
    for (const k of KOPORDNING) {
      const p = KOP[k], ag = ager(k), stor = k === 'allt', h = hojd(k);
      rect(r.ix - 2, y, r.iw + 4, h, PAL.kontur); rect(r.ix - 1, y + 1, r.iw + 2, h - 2, stor ? PAL.gul0 : PAL.pap1); rect(r.ix - 1, y + 1, r.iw + 2, 1, PAL.vit);
      g.drawImage(kopIkon(k), r.ix + 2, y + 5);
      skriv(T(p.namn), r.ix + 20, y + 4, { color: ink });
      if (p.basta && !ag) { const s2 = T(['Best value', 'Bäst värde']), w = textW(s2) + 6; rect(r.ix + r.iw - w, y + 3, w, 10, PAL.rod1); skriv(s2, r.ix + r.iw - w / 2, y + 4, { align: 'c', color: PAL.vit }); }
      stycke(T(p.text), r.ix + 20, y + 16, textB, { color: ink2 });
      const pris = ag ? T(['Owned', 'Köpt']) : H.pris?.(k) || p.usd;
      knapp('kop_' + k, r.ix + r.iw - 60, y + h - 24, 60, 20, pris, () => H.kop?.(k), { farg: ag ? 'gra' : 'gron', av: ag, ljud: null });
      y += h + 4;
    }
    knapp('aterstall', r.ix, y + 2, r.iw, 20, T(['Restore purchases', 'Återställ köp']), () => H.aterstall?.(), { farg: 'tra' });
    stycke(not, r.ix, y + 26, r.iw, { color: PAL.pap4, align: 'c' });
    rullaSlut(R2);
  },

  // ===== dagens gåva och svit =====
  gava(d, t) {
    const r = ram(232, 236, T(['Daily gift', 'Dagens gåva']), { bandFarg: PAL.rod1 });
    const dagIdx = S.gava.i % 7, klar = gavaKlar();
    const cw = Math.floor((r.iw - 6) / 4), ch = 46;
    GAVOR.forEach((gv, i) => {
      const x = r.ix + (i % 4) * (cw + 2) + (i >= 4 ? Math.floor(cw / 2) : 0), y = r.iy + Math.floor(i / 4) * (ch + 4);
      const idagKort = i === dagIdx;
      rect(x, y, cw, ch, PAL.kontur); rect(x + 1, y + 1, cw - 2, ch - 2, idagKort && klar ? PAL.gul0 : i < dagIdx ? PAL.pap2 : PAL.pap0);
      skriv(T(['Day {0}', 'Dag {0}'], i + 1), x + cw / 2, y + 3, { align: 'c', color: ink2 });
      g.drawImage(gv.lada ? RT.kista(0) : gv.stor ? RT.ikon('gava') : RT.ikon('glimmer'), Math.round(x + cw / 2 - 7), y + 14);
      skriv(tal(gv.glimmer), x + cw / 2, y + 33, { align: 'c', color: ink });
      if (i < dagIdx) g.drawImage(RT.ikon('bock'), x + cw - 13, y + 1);
      if (idagKort && klar && Math.floor(t * 3) % 2) rect(x, y, cw, 1, PAL.rod1);
    });
    let y = r.iy + 2 * (ch + 4) + 4;
    const sv = svitNu();
    g.drawImage(RT.ikon('svit'), r.ix, y - 2);
    skriv(T(['{0} days in a row: +{1}% on gifts', '{0} dagar i rad: +{1} % på gåvorna'], sv, Math.round(svitBonus() * 100)), r.ix + 16, y + 1, { color: ink });
    y += 13;
    const nasta = [3, 7, 14].find((n) => S.svit.bast < n);
    if (nasta) stycke(T(['A new beetle friend joins at {0} days in a row. One missed day is forgiven.', 'En ny skalbaggsvän kommer vid {0} dagar i rad. En missad dag förlåts.'], nasta), r.ix, y, r.iw, { color: ink2 });
    knapp('ta_gava', r.ix, r.y + r.h - 36, r.iw, 26, klar ? T(['Open gift', 'Öppna gåvan']) : T(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { if (!klar) return; const res = taGava(); if (res) { H.gava?.(res); } }, { farg: klar ? 'rod' : 'gra', av: !klar, ljud: null });
  },

  // ===== lagerkartan =====
  karta(d, t) {
    const r = ram(236, V.H - V.top - V.bot - 24, T(['Layer map', 'Lagerkartan']));
    const rh = Math.min(26, Math.floor((r.h - 40) / ANTAL_LAGER));
    for (let l = 1; l <= ANTAL_LAGER; l++) {
      const y = r.iy + (l - 1) * rh, L = LAGER[l], klar = S.besegrad >= l, nadd = S.djupast >= l, nasta = l === S.besegrad + 1;
      const rw = Math.round(r.iw * (1 - (l - 1) * 0.035)), cx = V.W / 2, f = MILJO[L.m];
      const farg = { rot: PAL.jord2, kri: PAL.kri2, svp: PAL.svamp2, glo: PAL.glod2 }[L.m];
      rect(Math.round(cx - rw / 2), y + 2, rw, rh - 4, PAL.kontur);
      rect(Math.round(cx - rw / 2) + 1, y + 3, rw - 2, rh - 6, klar ? farg : nadd ? PAL.pap3 : PAL.pap2);
      if (klar) rect(Math.round(cx - rw / 2) + 1, y + 3, rw - 2, 1, PAL.gul0);
      skriv(`${l}`, Math.round(cx - rw / 2) + 5, y + Math.round(rh / 2) - 4, { color: klar ? PAL.vit : ink });
      const namn = nadd || nasta ? T(L.vakt) : '???';
      skriv(namn, cx, y + Math.round(rh / 2) - 4, { align: 'c', color: klar ? PAL.vit : nasta ? PAL.rod2 : ink2 });
      if (klar) g.drawImage(RT.ikon('bock'), Math.round(cx + rw / 2) - 16, y + Math.round(rh / 2) - 7);
      else if (nasta && Math.floor(t * 2) % 2) prick(Math.round(cx + rw / 2) - 8, y + Math.round(rh / 2) - 1);
      if (STARTLAGER.includes(l) && startlager().includes(l) && l > 1) skriv('>', Math.round(cx - rw / 2) - 8, y + Math.round(rh / 2) - 4, { color: PAL.gras3 });
    }
    const y = r.iy + ANTAL_LAGER * rh + 2;
    stycke(T(['Beat a guardian to light up its layer. Beating layers 3, 6 and 9 lets you start deeper.', 'Besegra en vakt så tänds lagret. Klarar du lager 3, 6 och 9 kan du börja djupare.']), r.ix, y, r.iw, { color: ink2, align: 'c' });
  },

  // ===== kompisar =====
  vanner(d) {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 24, 340), T(['Friends', 'Kompisar']));
    const kod = H.minKod?.() || '······';
    skriv(T(['Your friend code', 'Din kompiskod']), V.W / 2, r.iy, { align: 'c', color: ink2 });
    skriv(kod.replace(/(\d{3})(\d{3})/, '$1 $2'), V.W / 2, r.iy + 11, { align: 'c', color: PAL.rod2, scale: 2 });
    const bw = Math.floor(r.iw / 2) - 2;
    knapp('bjud', r.ix, r.iy + 32, bw, 22, T(['Invite', 'Bjud in']), () => H.bjudIn?.(), { farg: 'gron', ikon: RT.ikon('dela') });
    knapp('laggtill', r.ix + bw + 4, r.iy + 32, bw, 22, T(['Add code', 'Lägg till']), () => ovanpa('kod', { s: '' }), { farg: 'tra' });
    let y = r.iy + 62;
    const lista = H.vanLista?.() || [];
    if (!lista.length) y += stycke(T(['No friends yet. Share your code, and you will see how deep your friends dig in the daily dive.', 'Inga kompisar än. Dela din kod, så ser du hur djupt kompisarna gräver i dagens dykning.']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    for (const v of lista.slice(0, 8)) {
      rad(r.ix - 2, y, r.iw + 4, 20);
      if (v.inne) { rect(r.ix + 2, y + 7, 5, 5, PAL.gras2); px(r.ix + 3, y + 8, PAL.gras0); }
      skriv(v.namn, r.ix + 10, y + 6, { color: ink });
      const s = v.idag ? T(['Layer {0} today', 'Lager {0} i dag'], v.idag.stjarnor) : '—';
      skriv(s, r.ix + r.iw - 2, y + 6, { align: 'r', color: v.idag ? PAL.gras3 : PAL.pap4 });
      y += 22;
    }
    // radera allt om mig på kompisservern (integritetspolicyn pekar hit); två tryck så att ingen raderar av misstag
    const bek = R.data.bek;
    knapp('nollstall', r.ix + 30, r.y + r.h - 54, r.iw - 60, 16, bek ? T(['Tap again to erase', 'Tryck igen för att radera']) : T(['Reset my friend code', 'Nollställ min kompiskod']), () => { if (!bek) { R.data.bek = true; return; } R.data.bek = false; H.nollstall?.(); }, { farg: bek ? 'rod' : 'gra' });
    knapp('fler_v', r.ix, r.y + r.h - 32, r.iw, 22, T(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => ovanpa('fler'), { farg: 'bla', ikon: RT.ikon('fler') });
  },
  kod(d) {
    const r = ram(200, 236, T(['Friend code', 'Kompiskod']));
    const s = d.s || '';
    rect(r.ix, r.iy, r.iw, 22, PAL.pap2);
    skriv((s + '······'.slice(s.length)).replace(/(.{3})(.{3})/, '$1 $2'), V.W / 2, r.iy + 4, { align: 'c', color: ink, scale: 2 });
    const kw = Math.floor((r.iw - 8) / 3);
    const tangenter = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'];
    tangenter.forEach((tk, i) => {
      const x = r.ix + (i % 3) * (kw + 4), y = r.iy + 28 + Math.floor(i / 3) * 26;
      knapp('tk' + tk, x, y, kw, 22, tk, () => {
        if (tk === '<') d.s = s.slice(0, -1);
        else if (tk === 'OK') { if (s.length === 6) { H.laggTill?.(s); stang(); } }
        else if (s.length < 6) d.s = s + tk;
      }, { farg: tk === 'OK' ? (s.length === 6 ? 'gron' : 'gra') : 'tra' });
    });
  },

  // ===== veckotopplistan (dagens dykning) =====
  topp(d, t) {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 24, 330), T(['Weekly top list', 'Veckans topplista']), { bandFarg: PAL.gul2 });
    const tp = H.topp?.();
    let y = r.iy;
    y += stycke(T(['Best daily dive this week. Same cave for everyone.', 'Veckans bästa dagliga dykning. Samma grotta för alla.']), r.ix + 4, y, r.iw - 26, { color: ink2, align: 'c' }) + 4;
    if (!tp) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, y + 10, { align: 'c', color: PAL.pap4 }); }
    else {
      for (const e of (tp.topp || []).slice(0, 10)) {
        rad(r.ix - 2, y, r.iw + 4, 17);
        if (e.jag) rect(r.ix - 1, y + 1, r.iw + 2, 15, PAL.gul0);
        skriv(`${e.plats}.`, r.ix + 2, y + 5, { color: ink2 });
        skriv(e.namn, r.ix + 18, y + 5, { color: ink });
        skriv(T(['L{0}', 'L{0}'], e.lager) + ' · ' + tal(e.poang), r.ix + r.iw - 2, y + 5, { align: 'r', color: PAL.gras3 });
        y += 18;
      }
      if (!(tp.topp || []).length) { y += stycke(T(['Nobody has dived this week yet. Be the first!', 'Ingen har dykt den här veckan än. Bli först!']), r.ix, y, r.iw, { color: ink2, align: 'c' }); }
      if (tp.min) { y += 4; skriv(T(['You: place {0} of {1}', 'Du: plats {0} av {1}'], tp.min.plats, tp.antal), V.W / 2, y, { align: 'c', color: PAL.rod2 }); }
      if (tp.cachad) skriv(T(['(offline)', '(utan nät)']), V.W / 2, r.y + r.h - 46, { align: 'c', color: PAL.pap4 });
    }
    const gjord = S.dagens.datum === idag() && S.dagens.gjord;
    knapp('topp_dyk', r.ix, r.y + r.h - 34, r.iw, 24, gjord ? T(['Done today: layer {0}', 'Klar i dag: lager {0}'], S.dagens.lager) : T(['Start the daily dive', 'Starta dagens dykning']), () => { if (!gjord) { stang(); visa('dagens'); } }, { farg: gjord ? 'gra' : 'bla', av: gjord });
  },
  dagens(d, t) {
    const r = ram(226, 210, T(['Daily dive', 'Dagens dykning']), { bandFarg: PAL.kri3 });
    const gjord = S.dagens.datum === idag() && S.dagens.gjord;
    let y = r.iy;
    y += stycke(T(['The same cave for everyone today. Each layer lasts 90 seconds, then its guardian comes. How deep can you dig?', 'Samma grotta för alla i dag. Varje lager varar 90 sekunder, sedan kommer vakten. Hur djupt kommer du?']), r.ix, y, r.iw, { color: ink2 }) + 6;
    const ord = dagensOrdning(dagNr());
    ord.forEach((m, i) => {
      const x = r.ix + i * Math.floor(r.iw / 4), farg = { rot: PAL.jord2, kri: PAL.kri2, svp: PAL.svamp2, glo: PAL.glod2 }[m];
      rect(x + 2, y, Math.floor(r.iw / 4) - 4, 31, PAL.kontur); rect(x + 3, y + 1, Math.floor(r.iw / 4) - 6, 29, farg);
      skriv(`${i * 3 + 1}–${i * 3 + 3}`, x + Math.floor(r.iw / 8), y + 3, { align: 'c', color: PAL.vit });
      const ik = RT.dekor({ rot: 'rot', kri: 'kristall', svp: 'svamp', glo: 'vent' }[m]);
      g.drawImage(ik, Math.round(x + Math.floor(r.iw / 8) - ik.width / 2), y + 29 - ik.height);
    });
    y += 36;
    stycke(T(['One try per day. Top list resets on Monday.', 'Ett försök per dag. Topplistan börjar om på måndag.']), r.ix, y, r.iw, { align: 'c', color: PAL.pap4 });
    knapp('dagens_start', r.ix, r.y + r.h - 36, r.iw, 26, gjord ? T(['Done today: layer {0}', 'Klar i dag: lager {0}'], S.dagens.lager) : T(['Start', 'Starta']), () => { if (gjord) return; stang(); H.dyk?.({ lager: 1, dagens: true }); }, { farg: gjord ? 'gra' : 'bla', av: gjord, ljud: gjord ? null : 'grav' });
  },

  // ===== inställningar =====
  install() {
    const r = ram(230, Math.min(V.H - V.top - V.bot - 20, 322), T(['Settings', 'Inställningar']));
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
    stycke(T(['Rollbrook collects anonymous statistics (no name, no tracking) to make the game better.', 'Rollbrook samlar anonym statistik (inget namn, ingen spårning) för att göra spelet bättre.']), r.ix, y, r.iw, { color: PAL.pap4, align: 'c' });
    skriv(H.versionsrad?.() || '', V.W / 2, r.y + r.h - 18, { align: 'c', color: PAL.pap4 });
  },
  sprak() {
    const r = ram(230, 46 + Math.ceil(SPRAKLISTA.length / 2) * 22, T(['Language', 'Språk']));
    const bw = Math.floor(r.iw / 2) - 2;
    SPRAKLISTA.forEach(([k, n], i) => knapp('sp_' + k, r.ix + (i % 2) * (bw + 4), r.iy + Math.floor(i / 2) * 22, bw, 20, n, () => bytSprak(k), { farg: k === SPRAK ? 'gul' : 'tra' }));
  },
  fler() {
    const r = ram(236, Math.min(V.H - V.top - V.bot - 24, 340), T(['More games', 'Fler spel']), { bandFarg: PAL.kri3 });
    const lista = H.flerLista?.() || [];
    if (!lista.length) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, r.iy + 10, { align: 'c', color: PAL.pap4 }); return; }
    const per = Math.floor((r.h - 30) / 26);
    lista.slice(0, per).forEach((a, i) => {
      const y = r.iy + i * 26;
      rad(r.ix - 2, y, r.iw + 4, 24);
      if (a.bild?.complete && a.bild.naturalWidth) g.drawImage(a.bild, r.ix, y + 2, 20, 20); else rect(r.ix, y + 2, 20, 20, PAL.pap3);
      skriv(a.namn.length > 26 ? a.namn.slice(0, 25) + '…' : a.namn, r.ix + 26, y + 8, { color: ink });
      zon('fler_' + i, r.ix - 2, y, r.iw + 4, 24, () => H.oppnaApp?.(a));
    });
  },

  // ===== erbjudanden =====
  erbjudande(d) {
    const k = d.k, p = KOP[k];
    const r = ram(224, 200, T(['Special offer', 'Erbjudande']), { bandFarg: PAL.rod2 });
    g.drawImage(kopIkon(k), Math.round(V.W / 2 - 7), r.iy);
    skriv(T(p.namn), V.W / 2, r.iy + 18, { align: 'c', color: ink });
    stycke(T(p.text), r.ix, r.iy + 31, r.iw, { color: ink2, align: 'c' });
    if (d.kvar) skriv(T(['Offer ends in {0}', 'Erbjudandet slutar om {0}'], tid(d.kvar() / 60000)), V.W / 2, r.y + r.h - 70, { align: 'c', color: PAL.rod2 });
    knapp('erbj_kop', r.ix, r.y + r.h - 58, r.iw, 24, H.pris?.(k) || p.usd, () => H.kop?.(k), { farg: 'gron', ljud: null });
    knapp('erbj_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), () => stang(), { farg: 'tra' });
  },
  notis() {
    const r = ram(224, 170, T(['Notifications?', 'Notiser?']), { stang: false });
    stycke(T(['Want a note when the mushroom shed is full and the daily dive opens? Your friends can also cheer you on.', 'Vill du få veta när svampboden är full och dagens dykning öppnar? Dina kompisar kan också heja på dig.']), r.ix, r.iy + 2, r.iw, { color: ink2, align: 'c' });
    knapp('notis_ja', r.ix, r.y + r.h - 58, r.iw, 24, T(['Yes please', 'Ja tack']), () => { stang(); H.notisJa?.(); }, { farg: 'gron' });
    knapp('notis_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), () => { stang(); H.notisNej?.(); }, { farg: 'tra' });
  },
  // ===== belöning och information =====
  beloning(d, t) {
    const r = ram(210, 140, d.titel || T(['Reward!', 'Belöning!']), { stang: false, bandFarg: PAL.gul2 });
    const ik = d.bild || RT.ikon(d.ikon || 'glimmer');
    g.drawImage(ik, Math.round(V.W / 2 - ik.width / 2), r.iy + 2);
    stycke(d.text || '', r.ix, r.iy + ik.height + 8, r.iw, { color: ink, align: 'c' });
    for (let i = 0; i < 24; i++) { const a = ((t * 0.5 + i * 0.37) % 1), x = Math.round(V.W / 2 + Math.sin(i * 2.3) * (40 + a * 70)), y = Math.round(r.y + a * 90 - 20); px(x, y, ['#f6d050', '#e8563f', '#4fc3e8', '#a8d65a'][i % 4]); px(x + 1, y, ['#f6d050', '#e8563f', '#4fc3e8', '#a8d65a'][i % 4]); }
    knapp('ok_bel', r.ix + 30, r.y + r.h - 30, r.iw - 60, 20, T(['Nice!', 'Toppen!']), () => stang(), { farg: 'gul' });
  },
  info(d) {
    const r = ram(210, 120, d.titel || '', { stang: false });
    stycke(d.text || '', r.ix, r.iy + 2, r.iw, { color: ink, align: 'c' });
    knapp('ok_info', r.ix + 30, r.y + r.h - 30, r.iw - 60, 20, 'OK', () => stang(), { farg: 'gul' });
  },
};

// ---------- stugornas rutor ----------
function kok() {
  const r = ram(236, 46 + Object.keys(KOK).length * 34, T(STUGOR.kok.namn));
  let y = r.iy;
  for (const k of Object.keys(KOK)) {
    const def = KOK[k], n = S.kok[k], c = kostKok(k);
    rad(r.ix - 2, y, r.iw + 4, 30);
    skriv(T(def.namn), r.ix + 2, y + 4, { color: ink });
    skriv(T(def.text), r.ix + 2, y + 16, { color: ink2 });
    pips(r.ix + r.iw - 104, y + 6, n);
    knapp('kok_' + k, r.ix + r.iw - 70, y + 5, 70, 20, c == null ? 'Max' : tal(c), () => { if (c != null && kopKok(k)) H.kopt?.(); else if (c != null) H.saknas?.(); }, { farg: c != null && S.glimmer >= c ? 'gron' : 'gra', ikon: c == null ? null : RT.ikon('glimmer'), av: c == null, ljud: null });
    y += 34;
  }
}
function bod(t) {
  const r = ram(226, 214, T(STUGOR.bod.namn));
  const n = S.stugor.bod, inne = bodInne(), tak = bodTak();
  let y = r.iy;
  skriv(T(['Level {0}', 'Nivå {0}'], n), r.ix, y, { color: ink2 });
  skriv(T(['{0} per hour, holds {1}', '{0} i timmen, rymmer {1}'], tal(bodTakt()), tal(tak)), r.ix + r.iw, y, { align: 'r', color: ink2 });
  y += 14;
  stapel(r.ix, y, r.iw, 10, inne / tak, PAL.gul1);
  skriv(`${tal(inne)} / ${tal(tak)}`, V.W / 2, y + 2, { align: 'c', color: PAL.ink });
  y += 16;
  knapp('skorda', r.ix, y, r.iw, 26, T(['Harvest {0} glimmer', 'Skörda {0} glimmer'], tal(inne)), () => { const g2 = bodSkorda(); if (g2) H.skordat?.(g2); }, { farg: inne > 0 ? 'gul' : 'gra', av: inne <= 0, ikon: RT.ikon('glimmer'), ljud: null });
  y += 34;
  const c = kostStuga('bod');
  if (c != null) {
    const nasta = STUGOR.bod.takt[n] * (ager('dubbelbod') ? 2 : 1);
    stycke(T(['Next level: {0} per hour.', 'Nästa nivå: {0} i timmen.'], tal(nasta)) + (n === 1 ? ' ' + T(['Unlocks Spore Puffs and Herb Tea.', 'Låser upp Sporpuffar och Örtte.']) : ''), r.ix, y, r.iw, { color: ink2 });
    knapp('bod_upp', r.ix, y + 22, r.iw, 22, T(['Upgrade for {0}', 'Bygg ut för {0}'], tal(c)), () => { if (byggStuga('bod')) H.byggt?.('bod'); else H.saknas?.(); }, { farg: S.glimmer >= c ? 'gron' : 'gra', ljud: null });
  } else skriv(T(['The shed is fully grown!', 'Boden är fullvuxen!']), V.W / 2, y + 6, { align: 'c', color: PAL.gras3 });
  if (!ager('dubbelbod')) knapp('bod_dubbel', r.ix, r.y + r.h - 32, r.iw, 20, T(['Double shed', 'Dubbel svampbod']) + ' · ' + (H.pris?.('dubbelbod') || KOP.dubbelbod.usd), () => ovanpa('erbjudande', { k: 'dubbelbod' }), { farg: 'rod' });
}
function smedja() {
  const r = ram(240, Math.min(V.H - V.top - V.bot - 20, 330), T(STUGOR.smedja.namn));
  const n = S.stugor.smedja, c = kostStuga('smedja');
  let y = r.iy + 12;   // under stängkrysset, så att Bygg ut-knappen inte täcker det
  skriv(T(['Smithy level {0}/3', 'Smedjan nivå {0}/3'], n), r.ix, y, { color: ink2 });
  if (c != null) knapp('smedja_upp', r.ix + r.iw - 96, y - 4, 96, 18, T(['Build out {0}', 'Bygg ut {0}'], tal(c)), () => { if (byggStuga('smedja')) H.byggt?.('smedja'); else H.saknas?.(); }, { farg: S.glimmer >= c ? 'gron' : 'gra', ljud: null });
  y += 16;
  for (const b of Object.keys(BORRAR)) {
    const def = BORRAR[b], har = harBorr(b), st = S.borrsteg[b], kost = BORRSTEG[st]?.kost, vald = S.val.borr === b;
    rad(r.ix - 2, y, r.iw + 4, 48, vald);
    g.drawImage(RT.ikon(har ? 'borr' : 'las'), r.ix + 1, y + 3);
    skriv(T(def.namn), r.ix + 18, y + 4, { color: ink });
    if (har) {
      pips(r.ix + 18, y + 15, st);
      skriv(st < 5 ? T(BORRSTEG[st].namn) : T(['All steps done', 'Alla steg klara']), r.ix + 52, y + 15, { color: ink2 });
      if (kost != null) knapp('borr_' + b, r.ix + r.iw - 64, y + 26, 64, 18, tal(kost), () => { if (kopBorr(b)) H.kopt?.(); else H.saknas?.(); }, { farg: S.glimmer >= kost ? 'gron' : 'gra', ikon: RT.ikon('glimmer'), ljud: null });
      if (!vald) knapp('valj_' + b, r.ix + r.iw - 132, y + 26, 64, 18, T(['Use', 'Använd']), () => { S.val.borr = b; spara(); }, { farg: 'tra' });
      else skriv(T(['In use', 'Används']), r.ix + r.iw - 100, y + 31, { align: 'c', color: PAL.gras3 });
    } else if (b === 'kristall') {
      stycke(T(def.text), r.ix + 18, y + 15, r.iw - 88, { color: ink2 });
      knapp('borr_kop', r.ix + r.iw - 64, y + 26, 64, 18, H.pris?.('kristallborr') || KOP.kristallborr.usd, () => ovanpa('erbjudande', { k: 'kristallborr' }), { farg: 'rod' });
    } else skriv(T(['Smithy level {0} needed', 'Kräver smedja nivå {0}'], def.las === 'smedja2' ? 2 : 3), r.ix + 18, y + 16, { color: PAL.pap4 });
    y += 52;
  }
}
function stall() {
  const lista = Object.keys(BAGGAR).filter((k) => k !== 'ingen');
  const r = ram(236, 40 + lista.length * 36, T(STUGOR.stall.namn));
  let y = r.iy;
  const krav = { svit3: 3, svit7: 7, svit14: 14 };
  for (const k of lista) {
    const def = BAGGAR[k], har = harBagge(k), vald = S.val.bagge === k;
    rad(r.ix - 2, y, r.iw + 4, 32, vald);
    if (har) g.drawImage(RT.bagge(k, Math.floor(performance.now() / 300) % 2), r.ix + 2, y + 10); else g.drawImage(RT.ikon('las'), r.ix + 1, y + 8);
    skriv(T(def.namn), r.ix + 18, y + 4, { color: ink });
    skriv(har ? T(def.text) : k === 'glodis' ? T(['In the Digger\'s Crate', 'I Grävarlådan']) : T(['{0} days in a row', '{0} dagar i rad'], krav[def.las] || 0), r.ix + 18, y + 17, { color: ink2 });
    if (har && !vald) knapp('bagge_' + k, r.ix + r.iw - 52, y + 7, 52, 18, T(['Bring', 'Ta med']), () => { S.val.bagge = k; spara(); }, { farg: 'tra' });
    else if (vald) skriv('✓', r.ix + r.iw - 10, y + 11, { color: PAL.gras3 });
    else if (k === 'glodis') knapp('bagge_kop', r.ix + r.iw - 52, y + 7, 52, 18, T(['Shop', 'Butik']), () => ovanpa('erbjudande', { k: 'gravarlada' }), { farg: 'rod' });
    y += 36;
  }
}
// köpens ikoner
function kopIkon(k) {
  return k === 'allt' ? RT.kista(1) : k === 'gravarlada' ? RT.bagge('glodis', 0) : k === 'dubbelbod' ? RT.dekor('svamp') : k === 'skattkista' ? RT.kista(0) : k === 'glimmerpung' ? RT.ikon('glimmer') : RT.ikon('kristall');
}
