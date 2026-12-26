// Rollbrook – banskärmen: tavlan, delarna, kulorna, lådan och knapparna. Dra en del från lådan till en ruta,
// tryck på en utlagd del för att vända den, dra den för att flytta den, eller dra ut den ur tavlan för att ta bort den.
import { g, V, PAL, rect, px, panel, knapp, zon, skriv, textW, pek, prick, stycke } from './skarm.js';
import * as RT from './ritning.js';
import { C, BW, BH, KOL, RAD, tolka, ROTERBAR, allaTunnlar, HISS_RADER } from './fysik.js';
import { SP, ladTyper, kvar, delPa, ledig, lagg, flytta, taBort, rotera, kulor, vaxlar, kuggar, nastaTecken } from './spel.js';
import { TECKEN_TYP, DELAR, PER_VANING, VANINGAR } from './data.js';
import { S, harLedtrad, obegransat } from './lager.js';
import { T, tal } from './sprak.js';

// ---------- var allt ligger ----------
export const L = { bx: 0, by: 0, ly: 0, ky: 0, slot: 30, per: 6, rader: 1 };
export function layout() {
  L.bx = Math.floor((V.W - BW) / 2);
  L.by = V.top + 26;
  L.ly = L.by + BH + 8;                // lådan
  L.ky = V.H - V.bot - 30;             // knapparna
  const n = ladTyper().length;
  L.per = Math.max(1, Math.min(n, Math.floor((V.W - 10) / (L.slot + 2))));
  L.rader = Math.max(1, Math.ceil(n / L.per));   // verkstaden har fler delar än som ryms på en rad
  if (L.rader > 1) L.per = Math.ceil(n / L.rader);
  if (L.ky < L.ly + 2 + 30 * L.rader) L.ky = L.ly + 2 + 30 * L.rader;
  return L;
}
export const cellAv = (x, y) => { const k = Math.floor((x - L.bx) / C), r = Math.floor((y - L.by) / C); return k >= 0 && k < KOL && r >= 0 && r < RAD ? { k, r } : null; };
export const cellXY = (k, r) => ({ x: L.bx + k * C, y: L.by + r * C });

// ---------- dra och släpp ----------
export const DR = { aktiv: false, typ: null, i: -1, x: 0, y: 0, x0: 0, y0: 0, flyttad: false };
let vid = () => {};
export const vidSpelvy = (f) => { vid = f; };
// facken i lådan: plats i ligger på rad ⌊i/per⌋, varje rad centrerad
function fack(i, n) {
  const r = Math.floor(i / L.per), pa = Math.min(L.per, n - r * L.per), w = L.slot + 2;
  return { x: Math.round(V.W / 2 - (pa * w - 2) / 2) + (i % L.per) * w, y: L.ly + r * 30 };
}
function slotAv(x, y) {
  const typer = ladTyper(), n = typer.length;
  for (let i = 0; i < n; i++) { const f = fack(i, n); if (x >= f.x - 1 && x <= f.x + L.slot && y >= f.y && y <= f.y + 28) return typer[i]; }
  return null;
}
export function spelPek(typ, p) {
  if (SP.laget !== 'bygg') return false;
  if (typ === 'ner') {
    const s = slotAv(p.x, p.y);
    if (s && kvar(s) > 0) { Object.assign(DR, { aktiv: true, typ: s, i: -1, x: p.x, y: p.y, x0: p.x, y0: p.y, flyttad: false }); return true; }
    const c = cellAv(p.x, p.y);
    if (c) { const i = delPa(c.k, c.r); if (i >= 0) { Object.assign(DR, { aktiv: true, typ: TECKEN_TYP[SP.delar[i].t], i, x: p.x, y: p.y, x0: p.x, y0: p.y, flyttad: false }); return true; } }
    return false;
  }
  if (!DR.aktiv) return false;
  if (typ === 'drag') { DR.x = p.x; DR.y = p.y; if (Math.hypot(p.x - DR.x0, p.y - DR.y0) > 5) DR.flyttad = true; return true; }
  if (typ === 'upp') {
    DR.aktiv = false;
    const c = cellAv(p.x, p.y);
    if (DR.i < 0) {
      if (c && DR.flyttad && lagg(DR.typ, c.k, c.r)) vid('lagd', { typ: DR.typ, k: c.k, r: c.r });
      else if (!DR.flyttad) vid('info', { typ: DR.typ });
    } else if (!DR.flyttad) { if (rotera(DR.i)) vid('roterad', { typ: DR.typ }); else vid('info', { typ: DR.typ }); }
    else if (c) { if (flytta(DR.i, c.k, c.r)) vid('lagd', { typ: DR.typ, k: c.k, r: c.r }); }
    else if (taBort(DR.i)) vid('borttagen');
    return true;
  }
  return false;
}

// ---------- ritningen ----------
const studsTid = new Map();
export function studsade(k, r) { studsTid.set(k * 100 + r, performance.now()); }
// plask i bäcken (rapporten a1) och koppen som blinkar rätt/fel med en kula som hoppar till (a3)
const plask = [], koppTid = new Map(), hoppTid = new Map();
export function plaskade(x) { plask.push({ x: Math.max(6, Math.min(BW - 6, x)), t0: performance.now() }); }
export function koppTraff(kk, ratt, kula) { koppTid.set(kk, { t0: performance.now(), ratt }); if (ratt) hoppTid.set(kula, performance.now()); }
// delen snäpper på plats (rapporten a4): 2 bilder studs och damm åt sidorna
let snapp = null;
export function snappade(k, r) { snapp = { k, r, t0: performance.now() }; }
const snappLyft = (k, r, n = 1) => {
  if (!snapp || snapp.r !== r || snapp.k < k || snapp.k >= k + n) return 0;
  const f = Math.floor((performance.now() - snapp.t0) / 50);
  return f === 0 ? 2 : f === 1 ? 1 : 0;
};
function ritaDamm() {
  if (!snapp) return;
  const f = Math.floor((performance.now() - snapp.t0) / 60);
  if (f > 3) return;
  const { x, y } = cellXY(snapp.k, snapp.r), yb = y + C - 3 - (f >> 1);
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? x - 1 - f * 2 : x + C + f * 2;
    rect(x0, yb, 2, 2, f < 2 ? PAL.tra1 : PAL.tra0); px(x0 + (s < 0 ? -1 : 2), yb - 1 - (f >> 1), PAL.tra0);
  }
}
export function rensaEffekter() { plask.length = 0; koppTid.clear(); hoppTid.clear(); }
function ritaPlask(bx, yb) {
  const nu = performance.now();
  for (let i = plask.length - 1; i >= 0; i--) {
    const f = Math.floor((nu - plask[i].t0) / 70);   // 4 bilder à 70 ms
    if (f > 3) { plask.splice(i, 1); continue; }
    const x = Math.round(bx + plask[i].x), y = yb;
    const ring = [3, 5, 7, 8][f], hojd = [3, 7, 9, 4][f];
    // ringen på vattnet
    rect(x - ring, y + 2, ring * 2 + 1, 1, f === 3 ? PAL.vat1 : PAL.vat0);
    if (f < 3) { px(x - ring - 1, y + 3, PAL.vat1); px(x + ring + 1, y + 3, PAL.vat1); }
    // dropparna
    if (f < 3) for (const [dx, h] of [[-2, hojd], [0, hojd + 2], [2, hojd]]) { const dxx = x + dx * (f + 1); rect(dxx, y - h, 2, 2, PAL.vat2); px(dxx, y - h, PAL.vat0); }
  }
}

function delBild(t, spoke = false) {
  switch (t) {
    case 'v': return RT.tratt(spoke);
    case 'o': return RT.studs(spoke);
    case 'x': return RT.vaxel(true, spoke);
    case 'X': return RT.vaxel(false, spoke);
    case 'm': return RT.magnet(true, spoke);
    case 'n': return RT.magnet(false, spoke);
    case 'R': case 'B': case 'G': case 'Y': return RT.sluss(t, spoke);
    case 'r': return RT.ranna(1, true, spoke);
    case 'l': return RT.ranna(1, false, spoke);
    case 'h': return RT.hiss(true, spoke);
    case 'H': return RT.hiss(false, spoke);
    case 'u': return RT.deltunnel(false, -1, spoke);
    case 'U': return RT.deltunnel(true, -1, spoke);
    case 'k': return RT.kuggRanna(3, spoke);
    case 'K': return RT.kuggRanna(-3, spoke);
    default: return null;
  }
}
// allt på tavlan samlas i en kö: först alla slagskuggor, sedan bilderna, så att ingen skugga hamnar på en del
let ko = [];
const lagg2 = (b, x, y, lyft = 0) => ko.push([b, x, y, lyft]);
function tomKo() {
  g.save(); g.beginPath(); g.rect(L.bx, L.by, BW, BH); g.clip();
  g.globalAlpha = 0.3; for (const [b, x, y, l] of ko) g.drawImage(RT.slag(b), x + 2 + l, y + 2 + l);
  g.restore();
  for (const [b, x, y, l] of ko) g.drawImage(b, x, y - l);
  ko = [];
}
// rännor i rad ritas som en lång ränna (samma som fysiken bygger)
function ritaRannor(lista, spoke) {
  const map = new Map();
  for (const d of lista) if (d.t === 'r' || d.t === 'l') map.set(d.r * 100 + d.k, d);
  for (const d of lista) {
    if (d.t !== 'r' && d.t !== 'l') continue;
    const fore = map.get(d.r * 100 + d.k - 1);
    if (fore && fore.t === d.t) continue;
    let n = 1;
    while (map.get(d.r * 100 + d.k + n)?.t === d.t) n++;
    const { x, y } = cellXY(d.k, d.r);
    lagg2(RT.ranna(n, d.t === 'r', spoke), x - 1, y - 1, snappLyft(d.k, d.r, n));
  }
}

function ritaBakgrund(t) {
  // kvarnens innervägg i våningens ton, lampor i takbjälken och Brams arbetsbänk nertill
  const v = SP.verkstad || SP.dagens ? 0 : Math.floor((SP.nr || 0) / PER_VANING), ladBotten = L.ly + 30 * L.rader + 2;
  const bank = L.ky - 9, plats = bank - ladBotten;
  g.drawImage(RT.rum(V.W, V.H, v, L.by + BH + 6, bank), 0, 0);
  if (V.top >= 30) for (const x of [0.24, 0.76]) { const l = RT.lampa(V.top - 28); g.drawImage(l, Math.round(V.W * x) - 7, 11); }
  if (plats < 26) return;
  // sakerna på bänken; Bram följer med i spelet
  const fot = bank + 4, sak = (b, x) => { g.save(); g.globalAlpha = 0.25; g.drawImage(RT.slag(b), x + 2, fot - b.height + 1); g.restore(); g.drawImage(b, x, fot - b.height); };
  const mitt = V.W / 2, kor = SP.laget === 'kor', klar = SP.laget === 'klar' && SP.res?.klar;
  const nyss = [...koppTid.values()].some((k) => k.ratt && performance.now() - k.t0 < 900);
  const br = klar || nyss ? RT.bram('glad', Math.floor(t * 6) % 2) : kor ? RT.bram('peka', 0) : RT.bram('sta', Math.floor(t * 1.5) % 7 === 6 ? 3 : 0);
  const trangt = plats < 30;
  sak(RT.verktyg(), Math.round(mitt + 14)); if (V.W >= 216 || trangt) sak(RT.rulle(), Math.round(mitt + (trangt ? -62 : 60)));
  if (plats >= 30) { sak(RT.burk(), Math.round(mitt - 92)); sak(br, Math.round(mitt - 48)); }
}

export function ritaSpel(t) {
  layout();
  ritaBakgrund(t);
  const { bx, by } = L;
  // ramen och tavlan
  g.globalAlpha = 0.28; rect(bx - 3, by - 2, BW + 12, BH + 13, '#1e1a14'); g.globalAlpha = 1;
  g.drawImage(RT.tavelram(BW + 12, BH + 12), bx - 6, by - 6);
  g.drawImage(RT.tavla(BW, BH), bx, by);
  // bäcken under tavlan (där kulorna som missar plaskar)
  for (let x = 0; x < BW; x += 32) g.drawImage(RT.back(Math.floor(t * 4) % 4), 0, 0, 32, 9, bx + x, by + BH - 9, 32, 9);

  const { fast, hinkar, koppar, tunnlar } = tolka(SP.bana);
  const bygg = SP.laget === 'bygg';
  // rutnätet: små blyertskryss i varje hörn, tydligare medan man bygger
  g.globalAlpha = bygg ? 0.6 : 0.25;
  for (let r = 1; r < RAD; r++) for (let k = 1; k < KOL; k++) { rect(bx + k * C - 1, by + r * C, 3, 1, PAL.bjork4); rect(bx + k * C, by + r * C - 1, 1, 3, PAL.bjork4); }
  g.globalAlpha = 1;

  // drar man en del: markera rutorna där den får ligga
  if (DR.aktiv && DR.flyttad) {
    const c = cellAv(DR.x, DR.y);
    if (c) {
      const ok = ledig(c.k, c.r, DR.i);
      const { x, y } = cellXY(c.k, c.r);
      g.globalAlpha = 0.45; rect(x + 1, y + 1, C - 2, C - 2, ok ? PAL.gras1 : PAL.rod1); g.globalAlpha = 1;
    }
  }

  // spåren från förra körningen (prickar i kulans färg)
  // också i missrutan, som hänvisar till prickarna (förr syntes de först efter «Justera banan»)
  const missad = SP.laget === 'klar' && SP.res && !SP.res.klar;
  g.save(); g.beginPath(); g.rect(bx, by, BW, BH - 8); g.clip();
  if (bygg || missad) for (const s of SP.spar) {
    if (!s) continue;
    const f = { R: PAL.rod1, B: PAL.bla1, G: PAL.gras1, Y: PAL.gul1 }[s.f];
    g.globalAlpha = 0.55;
    for (let i = 0; i < s.p.length; i += 4) rect(bx + s.p[i] - 1, by + s.p[i + 1] - 1, 2, 2, f);
    g.globalAlpha = 1;
  }

  g.restore();

  // fasta saker
  for (const d of fast) {
    const { x, y } = cellXY(d.k, d.r);
    if (d.t === '#') lagg2(RT.sten(d.k * 3 + d.r), x, y);
  }
  ritaRannor(fast, false);
  // utlagda delar (den man drar ritas vid fingret)
  const utlagda = SP.delar.filter((_, i) => !(DR.aktiv && DR.flyttad && i === DR.i));
  ritaRannor(utlagda, false);
  // hissarnas schakt: två skenor upp till raden där kulan släpps, med en liten avsats åt utgångens håll
  for (const d of [...fast, ...utlagda]) if (d.t === 'h' || d.t === 'H') {
    const { x, y } = cellXY(d.k, d.r), top = cellXY(d.k, Math.max(1, d.r - HISS_RADER)).y;
    if (y > top) lagg2(RT.schakt(y - top, d.t === 'h'), x - 4, top);   // en hiss på översta raden har inget schakt
  }
  const korVax = new Map();
  for (const v of vaxlar()) korVax.set(v.k * 100 + v.r, v.hoger);
  // kugghjulsrännorna under körningen: plankans vinkel i sju steg och kugghjulet som snurrar
  const korKugg = new Map();
  for (const q of kuggar()) korKugg.set(q.k * 100 + q.r, Math.round(q.vinkel / 0.46 * 3));
  // spelarens tunnlar: ett par har samma färgflagga som kartans tunnlar, en ensam tunnel är grå
  const tpar = allaTunnlar(SP.bana, utlagda), fastaT = tpar.filter((p) => !p.egen).length;
  const tnr = new Map();
  tpar.forEach((p, i) => { if (p.egen) { tnr.set(p.in.k * 100 + p.in.r, i); tnr.set(p.ut.k * 100 + p.ut.r, i); } });
  for (const d of [...fast, ...utlagda]) {
    if (d.t === '#' || d.t === 'r' || d.t === 'l') continue;
    const { x, y } = cellXY(d.k, d.r);
    let b = delBild(d.t);
    if ((d.t === 'x' || d.t === 'X') && korVax.has(d.k * 100 + d.r)) b = RT.vaxel(korVax.get(d.k * 100 + d.r));
    if (d.t === 'o') { const st = studsTid.get(d.k * 100 + d.r); if (st && performance.now() - st < 120) b = RT.studs(false, 1); }
    if ((d.t === 'k' || d.t === 'K') && korKugg.has(d.k * 100 + d.r)) b = RT.kuggRanna(korKugg.get(d.k * 100 + d.r), false, Math.floor(t * 6));
    if ((d.t === 'u' || d.t === 'U') && tnr.has(d.k * 100 + d.r)) b = RT.deltunnel(d.t === 'U', tnr.get(d.k * 100 + d.r));
    if (b) lagg2(b, x - 1, y - 1, snappLyft(d.k, d.r));
  }
  // tunnlar
  tunnlar.slice(0, fastaT).forEach((p, i) => { let c = cellXY(p.in.k, p.in.r); lagg2(RT.tunnel(false, i), c.x, c.y); c = cellXY(p.ut.k, p.ut.r); lagg2(RT.tunnel(true, i), c.x, c.y); });
  tomKo();
  ritaDamm();
  // utlagda rännor får en liten böjd pil i hörnet: tryck så vänds den (rapporten m2). Den försvinner när
  // spelaren har vänt delar några gånger.
  if (SP.laget === 'bygg' && (S.sett.vandn || 0) < 6) {
    for (const d of utlagda) if (d.t === 'r' || d.t === 'l') {
      const { x, y } = cellXY(d.k, d.r), ax = d.t === 'r' ? x + C - 8 : x + 2, ay = y + 2;
      for (const [dx, dy] of [[1, 0], [2, 0], [3, 0], [0, 1], [4, 1], [0, 2], [3, 2], [4, 2], [5, 2], [4, 3]]) px(ax + (d.t === 'r' ? dx : 5 - dx), ay + dy, PAL.ink2);
    }
  }
  // fasta delar får en liten nit i hörnet, så att man ser att de inte går att flytta
  for (const d of fast) if (d.t !== '#') { const { x, y } = cellXY(d.k, d.r); rect(x + 1, y + 1, 2, 2, PAL.sten3); px(x + 1, y + 1, PAL.sten0); }
  // ledtrådar: pulserande ram
  for (const h of SP.hjalp) {
    const a = (performance.now() - h.t0) / 1000;
    if (a > 4) continue;
    if (Math.floor(a * 4) % 2 === 0) { const { x, y } = cellXY(h.k, h.r); g.globalAlpha = 0.9; rect(x, y, C, 1, PAL.gul1); rect(x, y + C - 1, C, 1, PAL.gul1); rect(x, y, 1, C, PAL.gul1); rect(x + C - 1, y, 1, C, PAL.gul1); g.globalAlpha = 1; }
  }
  // utlagda ledtrådsdelar får en liten glödlampa
  for (const d of utlagda) if (d.hjalp) { const { x, y } = cellXY(d.k, d.r); rect(x + C - 4, y + 1, 3, 3, PAL.gul1); px(x + C - 4, y + 1, PAL.vit); }
  // koppar
  for (const c of koppar) {
    const { x, y } = cellXY(c.k, c.r);
    g.drawImage(RT.kopp(c.farg), x, y + 4);
    const kt = koppTid.get(c.k), a = kt ? performance.now() - kt.t0 : 1e9;
    if (a < 600 && Math.floor(a / 100) % 2 === 0) {
      const f = kt.ratt ? PAL.gras1 : PAL.rod1;
      rect(x, y + 4, 24, 2, f); rect(x, y + 22, 24, 2, f); rect(x, y + 4, 2, 20, f); rect(x + 22, y + 4, 2, 20, f);
    }
  }
  // hinkarna med kulorna som väntar
  const slappta = SP.V ? SP.V.hinkar : null;
  hinkar.forEach((h) => {
    const { x, y } = cellXY(h.k, h.r);
    g.drawImage(RT.hink(), x, y);
    const vantar = slappta ? slappta.filter((s) => s.k === h.k && !s.slappt).map((s) => s.farg) : [...h.kulor];
    vantar.slice(0, 4).forEach((f, i) => g.drawImage(RT.kula(f, S.valtSkal), x + 3 + (i % 2) * 8 + (i >= 2 ? (i % 2 ? -2 : 2) : 0), y + 1 - (i >= 2 ? 5 : 0)));
    g.drawImage(RT.hinkFram(), x, y);
    if (vantar.length > 4) skriv('+' + (vantar.length - 4), x + C - 1, y - 6, { align: 'r', color: PAL.ink });
  });
  // kulorna, klippta mot tavlan: en kula som missar försvinner i bäcken i stället för att synas på väggen under
  g.save(); g.beginPath(); g.rect(bx, by, BW, BH); g.clip();
  kulor().forEach((k, i) => {
    if (k.ute) return;
    const p = k.b.position, ht = hoppTid.get(i), hf = ht ? Math.floor((performance.now() - ht) / 50) : 9;
    const hopp = hf < 5 ? [1, 3, 4, 3, 1][hf] : 0;
    const vr = ((Math.floor((k.rull || 0) / (Math.PI / 2)) % 4) + 4) % 4;   // 4 lägen per varv
    g.drawImage(RT.kula(k.farg, S.valtSkal, vr), Math.round(bx + p.x - 4.5), Math.round(by + p.y - 4.5) - hopp);
  });
  ritaPlask(bx, by + BH - 8);
  g.restore();
  // delen man drar
  if (DR.aktiv && DR.flyttad) {
    const t0 = DR.i >= 0 ? SP.delar[DR.i]?.t : nastaTecken(DR.typ);
    const b = delBild(t0);
    if (b) { g.globalAlpha = 0.85; g.drawImage(b, Math.round(DR.x - 13), Math.round(DR.y - 20)); g.globalAlpha = 1; }
  }

  ritaHud(t);
  ritaLada(t);
  ritaKnappar(t);
  if (SP.laget === 'klar' && SP.res && !SP.res.klar) ritaMiss(t);
}

function ritaHud(t) {
  const y = V.top + 3;
  knapp('meny', 5, y, 22, 18, '', () => vid('meny'), { farg: 'tra', ikon: RT.ikon('meny') });
  const kompis = SP.verkstad && SP.bana.kompis;
  const titel = kompis ? T(['Track {0}', 'Bana {0}'], kompis.replace(/(\d{3})(\d{3})/, '$1 $2')) : SP.verkstad ? T(['Workshop', 'Verkstaden']) : SP.dagens ? T(['Daily level', 'Dagens bana']) : T(['Level {0}', 'Bana {0}'], SP.nr + 1);
  // skylten fyller platsen mellan menyknappen och stjärnorna (fast bredd hamnade under stjärnorna på breda telefoner)
  // i verkstaden står knapparna Kod och Dela till höger (en kompis bana: målet), så skylten krymper efter dem
  const kodT = T(['Code', 'Kod']), kodW = textW(kodT) + 12;
  const under = kompis ? T(['Goal: {0} parts', 'Mål: {0} delar'], SP.bana.par) : '';
  const hoger = kompis ? textW(under) + 12 : SP.verkstad ? kodW + 22 + 14 : 70;
  const px0 = 31, pw = Math.max(50, Math.min(140, V.W - hoger - px0 - 3)), pcx = px0 + pw / 2;
  panel(px0, y - 1, pw, 20, 'pap');
  skriv(titel, pcx, y + 5, { align: 'c', color: PAL.ink });
  if (kompis) { panel(V.W - textW(under) - 12, y - 1, textW(under) + 9, 20, 'pap'); skriv(under, V.W - 8, y + 5, { align: 'r', color: PAL.ink2, shadow: PAL.bjork1 }); return; }
  if (SP.verkstad) {
    knapp('bana_dela', V.W - 28, y, 22, 18, '', () => vid('delaBana'), { farg: 'gron', ikon: RT.ikon('dela') });
    knapp('bana_kod', V.W - 32 - kodW, y, kodW, 18, kodT, () => vid('bankod'), { farg: 'tra' });
    return;
  }
  // målet: tre stjärnor med högst «par» delar
  const par = SP.bana.par, delar = SP.delar.length;
  const n = delar <= par ? 3 : delar <= par + 2 ? 2 : 1;
  panel(V.W - 70, y - 1, 66, 20, 'pap');
  for (let i = 0; i < 3; i++) g.drawImage(RT.stjarna(i < n), V.W - 67 + i * 10, y + 3);
  skriv(`${delar}/${par}`, V.W - 8, y + 5, { align: 'r', color: delar <= par ? PAL.gras4 : PAL.rod3 });
  zon('mal', V.W - 66, y, 62, 16, () => vid('mal'), { ljud: 'tap' });
}

function ritaLada(t) {
  const typer = ladTyper(), n = typer.length, w = L.slot;
  if (!n) return;
  const tw = L.per * (w + 2) + 6; g.drawImage(RT.fackLada(tw, 30 * L.rader + 6), Math.round(V.W / 2 - tw / 2), L.ly - 4);
  typer.forEach((typ, i) => {
    const { x, y } = fack(i, n), k = kvar(typ), tom = k <= 0;
    // facket: ljus björk när det finns delar kvar, mörkt och tomt annars
    rect(x, y, w, 28, tom ? PAL.tra4 : PAL.tra3); rect(x + 1, y + 1, w - 2, 26, tom ? '#8a6242' : PAL.bjork1);
    rect(x + 1, y + 1, w - 2, 1, tom ? PAL.tra4 : PAL.bjork3); rect(x + 1, y + 1, 1, 26, tom ? PAL.tra4 : PAL.bjork2); rect(x + 1, y + 26, w - 2, 1, tom ? PAL.tra2 : PAL.bjork0);
    if (tom) g.globalAlpha = 0.4;
    g.drawImage(RT.delIkon(typ), x + 2, y + 2);
    g.globalAlpha = 1;
    skriv('×' + k, x + w - 2, y + 18, { align: 'r', color: tom ? PAL.bjork2 : PAL.ink, shadow: tom ? null : PAL.bjork0 });
    zon('lada_' + typ, x, y, w, 28, null, { ljud: null, nyp: 0 });
  });
}

function ritaKnappar(t) {
  const y = L.ky, kw = V.kw - 12, x0 = V.kx + 6;
  if (SP.laget === 'bygg') {
    const sm = Math.floor((kw - 4 * 4) / 5);
    knapp('angra', x0, y, sm, 24, '', () => vid('angra'), { farg: 'tra', ikon: RT.ikon('angra'), av: !SP.historik.length });
    knapp('rensa', x0 + sm + 4, y, sm, 24, '', () => vid('rensa'), { farg: 'tra', ikon: RT.ikon('rensa'), av: !SP.delar.length });
    const led = obegransat() ? '∞' : String(S.ledtradar);
    knapp('ledtrad', x0 + (sm + 4) * 2, y, sm, 24, led, () => vid('ledtrad'), { farg: harLedtrad() && !SP.verkstad ? 'gul' : 'gra', av: SP.verkstad, ikon: RT.ikon('ledtrad'), tryckAv: true });
    knapp('kor', x0 + (sm + 4) * 3, y, kw - (sm + 4) * 3, 24, T(['RUN', 'KÖR']), () => vid('kor'), { farg: 'gron', ikon: RT.ikon('kor'), ljud: null });
  } else if (SP.laget === 'kor') {
    const hw = Math.floor((kw - 4) / 2);
    knapp('fart', x0, y, hw, 24, '×' + SP.fart, () => vid('fart'), { farg: 'tra', ikon: RT.ikon('snabb') });
    knapp('stopp', x0 + hw + 4, y, kw - hw - 4, 24, T(['STOP', 'STOPP']), () => vid('stopp'), { farg: 'rod', ikon: RT.ikon('stopp') });
  } else if (SP.res && !SP.res.klar) {
    knapp('justera', x0, y, kw, 24, T(['Adjust the track', 'Justera banan']), () => vid('stopp'), { farg: 'gul' });
  }
}

function ritaMiss(t) {
  // överst på tavlan, där trattarna sitter, så att mitten (där kulan gick fel) syns
  const r = SP.res, w = Math.min(V.W - 20, 210), x = Math.round((V.W - w) / 2), y = L.by + 4;
  panel(x, y, w, 58, 'pap');
  skriv(T(['{0} of {1} marbles in the right cup', '{0} av {1} kulor i rätt kopp'], r.ratt, r.totalt), V.W / 2, y + 9, { align: 'c', color: PAL.ink });
  const varfor = r.fel ? T(['Some went into the wrong cup.', 'Några hamnade i fel kopp.']) : r.ute ? T(['Some splashed into the brook.', 'Några plaskade ner i bäcken.']) : T(['Some got stuck on the way.', 'Några fastnade på vägen.']);
  stycke(varfor + ' ' + T(['The dots show where they rolled.', 'Prickarna visar var de rullade.']), x + 10, y + 22, w - 20, { color: PAL.ink2, align: 'c' });
}

// en liten rad om delen när man trycker på den i lådan
export function delText(typ) { const d = DELAR[typ]; return d ? `${T(d.namn)}: ${T(d.text)}` : ''; }
export const vaningAv = (nr) => VANINGAR[Math.floor(nr / PER_VANING)];
