// Rollbrook – det som sparas (localStorage), ekonomin i byn, svit, dagens gåva, svampboden och köpen.
import { STUGOR, KOK, BORRSTEG, GAVOR, LAMPOR, BAGGAR, BORRAR, VAPEN, EGEN, STARTLAGER, KOP } from './data.js';

const NYCKEL = 'rollbrook.spar';
const DAG = 864e5;
const NAMN1 = ['Brave', 'Sleepy', 'Lucky', 'Tiny', 'Sunny', 'Mossy', 'Dusty', 'Merry', 'Gentle', 'Quick', 'Cozy', 'Bright'];
const NAMN2 = ['Mole', 'Digger', 'Burrower', 'Pebble', 'Root', 'Lamp', 'Beetle', 'Truffle', 'Acorn', 'Clover'];

function ny() {
  return {
    v: 1, skapad: Date.now(), glimmer: 0,
    stugor: { kok: 1, bod: 1, smedja: 0, stall: 0 },
    kok: { liv: 0, skada: 0, fart: 0, nos: 0, glimmer: 0, ljus: 0 },
    borrsteg: { stal: 0, rot: 0, glod: 0, kristall: 0 },
    val: { borr: 'stal', lampa: 'sprackla', bagge: 'ingen', start: 1 },
    djupast: 0, besegrad: 0, dyk: 0, klaraDyk: 0, doda: 0, glimmerTot: 0, basta: { lager: 0, tid: 0, kryp: 0 },
    svit: { n: 0, sista: '', bast: 0, forlat: '' },
    gava: { i: 0, sista: '' },
    bod: { t: Date.now() - 2 * 3600e3, fullSedd: false },
    kop: { own: {}, tx: [] },
    erbj: { lada: 0, ladaSedd: false, bod: false, borr: false },
    dagens: { datum: '', gjord: false, lager: 0, poang: 0 },
    guide: { steg: 0, klar: false },
    dagar: [], glada: 0, nick: '', ljud: { musik: 0.7, ljud: 1 }, sett: {},
    ab: Math.random() < 0.5 ? 'a' : 'b',   // G4: A/B-variant per installation (b får Grävarlådan efter 2 dykningar, a efter 3)
  };
}
function lasIn() {
  try {
    const s = JSON.parse(localStorage.getItem(NYCKEL) || 'null');
    if (s && s.v === 1) {
      const b = ny();
      for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
      for (const k of ['stugor', 'kok', 'borrsteg', 'val', 'svit', 'gava', 'bod', 'kop', 'erbj', 'dagens', 'guide', 'ljud', 'basta']) s[k] = { ...b[k], ...(s[k] || {}) };
      return s;
    }
  } catch { /* trasig sparning: börja om */ }
  return null;
}
const lasad = lasIn();
export const S = lasad || ny();
export const nySpelare = !lasad;
if (!S.nick) S.nick = NAMN1[Math.floor(Math.random() * NAMN1.length)] + ' ' + NAMN2[Math.floor(Math.random() * NAMN2.length)] + ' ' + (10 + Math.floor(Math.random() * 90));
let sparTimer = 0;
export function spara(direkt = false) {
  const gor = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ } };
  if (direkt) { clearTimeout(sparTimer); gor(); return; }
  clearTimeout(sparTimer); sparTimer = setTimeout(gor, 300);
}
window.addEventListener?.('pagehide', () => spara(true));
document.addEventListener?.('visibilitychange', () => { if (document.hidden) spara(true); });

// ---------- dagar (telefonens lokala datum) ----------
export const idag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dagSkillnad = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / DAG);
export function markeraDag() {
  const d = idag();
  if (!S.dagar.includes(d)) { S.dagar.push(d); if (S.dagar.length > 60) S.dagar.shift(); spara(); }
}
export const speldagar = () => S.dagar.length;

// ---------- svit: dagar i rad med en dykning. En missad dag förlåts (men bara en i taget). ----------
export function svitNu() {
  if (!S.svit.sista) return 0;
  const d = dagSkillnad(S.svit.sista, idag());
  return d <= 2 ? S.svit.n : 0;
}
export function svitDyk() {
  const d = idag();
  if (S.svit.sista === d) return { n: S.svit.n, ny: false };
  const gap = S.svit.sista ? dagSkillnad(S.svit.sista, d) : 99;
  let forlat = false;
  if (gap === 1) S.svit.n += 1;
  else if (gap === 2 && S.svit.forlat !== S.svit.sista) { S.svit.n += 1; S.svit.forlat = d; forlat = true; }
  else S.svit.n = 1;
  S.svit.sista = d; S.svit.bast = Math.max(S.svit.bast, S.svit.n);
  spara();
  return { n: S.svit.n, ny: true, forlat };
}
// svitbonus på dagens gåva: +10 % per dag, högst +100 %
export const svitBonus = () => Math.min(1, Math.max(0, svitNu() - 1) * 0.1);

// ---------- dagens gåva: sju kort ----------
export const gavaKlar = () => S.gava.sista !== idag();
export function taGava() {
  if (!gavaKlar()) return null;
  const g = GAVOR[S.gava.i % 7];
  let glimmer = Math.round(g.glimmer * (1 + svitBonus()));
  if (g.lada) glimmer += 100 + Math.floor(Math.random() * 5) * 50;
  S.glimmer += glimmer; S.glimmerTot += glimmer;
  const kort = S.gava.i % 7;
  S.gava.i = (S.gava.i + 1) % 7; S.gava.sista = idag();
  spara();
  return { kort, glimmer };
}

// ---------- svampboden: odlar glimmer med ett tak ----------
export function bodTakt() {
  const n = Math.max(1, S.stugor.bod), t = STUGOR.bod.takt[n - 1];
  return t * (ager('dubbelbod') ? 2 : 1);
}
export const bodTak = () => bodTakt() * STUGOR.bod.timmar;
export function bodInne(t = Date.now()) { return Math.min(bodTak(), Math.floor((t - S.bod.t) / 3600e3 * bodTakt())); }
export const bodFull = (t = Date.now()) => bodInne(t) >= bodTak();
export const bodFullTid = () => S.bod.t + bodTak() / bodTakt() * 3600e3;
export function bodSkorda() {
  const n = bodInne();
  if (n <= 0) return 0;
  S.glimmer += n; S.glimmerTot += n; S.bod.t = Date.now();
  spara();
  return n;
}

// ---------- köp ----------
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (k !== 'allt' && !!S.kop.own.allt));
export function geProdukt(k) {
  if (KOP[k]?.forbruk) { S.glimmer += KOP[k].glimmer; S.glimmerTot += KOP[k].glimmer; S.kop.antal = (S.kop.antal || 0) + 1; spara(true); return true; }
  const forst = !S.kop.own[k];
  S.kop.own[k] = Date.now();
  // glimret i Grävarlådan ges en gång, även om Allt köps efteråt
  if (forst && (k === 'gravarlada' || k === 'allt') && !S.kop.ladaGlimmer) { S.glimmer += 1500; S.kop.ladaGlimmer = true; }
  if (k === 'gravarlada' || k === 'allt') S.val.bagge = 'glodis';
  if (k === 'kristallborr' || k === 'allt') S.val.borr = 'kristall';
  spara(true);
  return true;
}
export const extraVal = () => ager('gravarlada');

// ---------- vad är upplåst? ----------
export function upplast(las) {
  switch (las) {
    case 'start': return true;
    case 'smedja': return S.stugor.smedja >= 1;
    case 'smedja2': return S.stugor.smedja >= 2;
    case 'smedja3': return S.stugor.smedja >= 3;
    case 'stall': return S.stugor.stall >= 1;
    case 'svampbod2': return S.stugor.bod >= 2;
    case 'lager3': return S.djupast >= 3;
    case 'lager4': return S.djupast >= 4;
    case 'lager6': return S.djupast >= 6;
    case 'svit3': return S.svit.bast >= 3;
    case 'svit7': return S.svit.bast >= 7;
    case 'svit14': return S.svit.bast >= 14;
    case 'kop': return false;
    default: return false;
  }
}
export const harBorr = (k) => (k === 'kristall' ? ager('kristallborr') : upplast(BORRAR[k]?.las));
export const harLampa = (k) => upplast(LAMPOR[k]?.las);
export const harBagge = (k) => (k === 'glodis' ? ager('gravarlada') : upplast(BAGGAR[k]?.las));
export const vapenPool = () => Object.keys(VAPEN).filter((k) => upplast(VAPEN[k].las));
export const egenPool = () => Object.keys(EGEN).filter((k) => upplast(EGEN[k].las));
export const startlager = () => STARTLAGER.filter((l) => l === 1 || S.besegrad >= l - 1);

// ---------- köpa i byn ----------
export function kostStuga(k) { const n = S.stugor[k] || 0, l = STUGOR[k].kost; return n >= l.length ? null : l[n]; }
export function byggStuga(k) {
  const c = kostStuga(k);
  if (c == null || S.glimmer < c) return false;
  S.glimmer -= c; S.stugor[k] = (S.stugor[k] || 0) + 1;
  spara(true);
  return true;
}
export const kostKok = (k) => KOK[k].kost[S.kok[k]] ?? null;
export function kopKok(k) {
  const c = kostKok(k);
  if (c == null || S.glimmer < c) return false;
  S.glimmer -= c; S.kok[k] += 1; spara(true); return true;
}
export const kostBorr = (b) => BORRSTEG[S.borrsteg[b]]?.kost ?? null;
export function kopBorr(b) {
  const c = kostBorr(b);
  if (c == null || S.glimmer < c || !harBorr(b)) return false;
  S.glimmer -= c; S.borrsteg[b] += 1; spara(true); return true;
}

// ---------- erbjudanden ----------
// Grävarlådan (startpaketet, G2) erbjuds efter tredje (variant b: andra) hemkomsten, i 72 timmar (sedan finns den kvar i butiken)
export function ladaErbjudande() {
  if (ager('gravarlada')) return null;
  if (!S.erbj.lada && S.klaraDyk >= (S.ab === 'b' ? 2 : 3)) { S.erbj.lada = Date.now(); spara(); }
  if (!S.erbj.lada) return null;
  const kvar = S.erbj.lada + 72 * 3600e3 - Date.now();
  return kvar > 0 ? kvar : null;
}
