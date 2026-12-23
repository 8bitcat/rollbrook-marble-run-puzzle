// Rollbrook – det som sparas (localStorage): banor och stjärnor, ledtrådar, kulsamlingen, svit, dagens gåva och köpen.
import { GAVOR, KOP, PER_VANING, BYGGDA_VANINGAR, SKAL, BRAM, LEDGAVA } from './data.js';

const NYCKEL = 'rollbrook.spar';
export const ANTAL_BANOR = PER_VANING * BYGGDA_VANINGAR;

function ny() {
  return {
    v: 1, skapad: Date.now(),
    stjarnor: {},            // banans nummer (0-) → bästa antal stjärnor
    minst: {},               // banans nummer → minsta antal delar
    sparat: {},              // banans nummer → delarna spelaren hade ute senast
    korningar: {},           // banans nummer → antal körningar
    korTot: 0, klaraTot: 0,
    ledtradar: 3, ledVisade: {},
    skal: { glas: 1 }, valtSkal: 'glas',
    svit: { n: 0, sista: '', bast: 0, forlat: '' },
    gava: { i: 0, sista: '' },
    kop: { own: {}, tx: [] },
    erbj: { lada: 0, ladaSedd: false, nyckel: false, hela: false },
    dagens: { datum: '', gjord: false, delar: 0, forsok: 0 },
    guide: { steg: 0, klar: false },
    mastare: {},             // banans nummer → 1 när den klarats med en del färre än målet (rapporten s4)
    dsvit: { n: 0, sista: '' },   // dagar med dagens bana klarad (30 ger Kometen)
    mil: 0,                  // hur många belöningar för var femte klarad bana som är utdelade (banbeloning)
    verkstad: [],            // delarna i verkstaden (rapporten s2)
    dagar: [], nick: '', ljud: { musik: 0.7, ljud: 1 }, sett: {},
    ab: Math.random() < 0.5 ? 'a' : 'b',   // G4: A/B-variant per installation (b får lådan efter bana 6, a efter bana 8)
  };
}
function lasIn() {
  try {
    const s = JSON.parse(localStorage.getItem(NYCKEL) || 'null');
    if (s && s.v === 1) {
      const b = ny();
      for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
      for (const k of ['svit', 'gava', 'kop', 'erbj', 'dagens', 'guide', 'ljud', 'dsvit']) s[k] = { ...b[k], ...(s[k] || {}) };
      // dagarna räknas ihop och nollas aldrig: den som haft en längre svit förut får tillbaka den
      s.svit.n = Math.max(s.svit.n || 0, s.svit.bast || 0);
      s.dsvit.n = Math.max(s.dsvit.n || 0, s.dagensAntal || 0);
      return s;
    }
  } catch { /* trasig sparning: börja om */ }
  return null;
}
const lasad = typeof localStorage === 'undefined' ? null : lasIn();
export const S = lasad || ny();
export const nySpelare = !lasad;
let sparTimer = 0;
export function spara(direkt = false) {
  const gor = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ } };
  if (direkt) { clearTimeout(sparTimer); gor(); return; }
  clearTimeout(sparTimer); sparTimer = setTimeout(gor, 300);
}
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => spara(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) spara(true); });
}

// ---------- dagar (telefonens lokala datum) ----------
export const idag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function markeraDag() {
  const d = idag();
  if (!S.dagar.includes(d)) { S.dagar.push(d); if (S.dagar.length > 60) S.dagar.shift(); spara(); }
}
export const speldagar = () => S.dagar.length;

// ---------- speldagar: dagar med en klarad bana. De läggs ihop, och en missad dag tar aldrig bort något. ----------
export const svitNu = () => S.svit.n;
export function svitKlar() {
  const d = idag();
  if (S.svit.sista === d) return { n: S.svit.n, ny: false };
  S.svit.n += 1;
  S.svit.sista = d; S.svit.bast = Math.max(S.svit.bast, S.svit.n);
  spara();
  return { n: S.svit.n, ny: true };
}

// ---------- dagens gåva: sju kort ----------
export const gavaKlar = () => S.gava.sista !== idag();
export function taGava() {
  if (!gavaKlar()) return null;
  const kort = S.gava.i % 7, g = GAVOR[kort];
  let led = g.ledtradar, skal = null;
  if (g.skal) { if (!S.skal[g.skal]) { S.skal[g.skal] = 1; skal = g.skal; } else led += 2; }
  S.ledtradar += led;
  S.gava.i = (S.gava.i + 1) % 7; S.gava.sista = idag();
  spara(true);
  return { kort, led, skal };
}

// ---------- köp ----------
const ALLT = ['hela', 'guld'];
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (k !== 'guld' && ALLT.some((a) => S.kop.own[a])) || (k === 'hela' && !!S.kop.own.guld));
export const obegransat = () => ager('hela');
export const allaVaningar = () => ager('nyckel') || ager('hela');
export function geProdukt(k) {
  const p = KOP[k];
  if (!p) return false;
  if (p.forbruk) { S.ledtradar += p.ledtradar || 0; S.kop.antal = (S.kop.antal || 0) + 1; spara(true); return true; }
  const forst = !S.kop.own[k];
  S.kop.own[k] = Date.now();
  if (forst) {
    if (k === 'lada') { S.ledtradar += 10; S.skal.virvel = 1; S.skal.kattoga = 1; }
    if (k === 'nyckel') S.ledtradar += 15;
    if (k === 'hela' || k === 'guld') for (const s of Object.keys(SKAL)) if (s !== 'guld' || k === 'guld') S.skal[s] = 1;
    if (k === 'guld') S.valtSkal = 'guld';
  }
  spara(true);
  return true;
}
// månadens kulor och Kometen går bara att få i dagens bana (Hela kvarnen ger dem inte)
export const harSkal = (s) => !!S.skal[s] || (s !== 'guld' && s !== 'komet' && !/^man\d+$/.test(s) && obegransat()) || (s === 'guld' && ager('guld'));
export const harLedtrad = () => obegransat() || S.ledtradar > 0;
export function anvandLedtrad() { if (obegransat()) return true; if (S.ledtradar <= 0) return false; S.ledtradar--; spara(); return true; }

// ---------- banorna ----------
export const klar = (nr) => (S.stjarnor[nr] || 0) > 0;
export const antalKlara = () => Object.keys(S.stjarnor).filter((k) => S.stjarnor[k] > 0 && +k < ANTAL_BANOR).length;
export const stjarnorTot = () => Object.entries(S.stjarnor).reduce((a, [k, v]) => a + (+k < ANTAL_BANOR ? v : 0), 0);
export const vaningKlar = (v) => { for (let i = v * PER_VANING; i < (v + 1) * PER_VANING; i++) if (!klar(i)) return false; return true; };
export const klaraPaVaning = (v) => { let n = 0; for (let i = v * PER_VANING; i < (v + 1) * PER_VANING; i++) if (klar(i)) n++; return n; };
// våningen är öppen när förra våningen är klar, eller med Kvarnnyckeln/Hela kvarnen
export const vaningOppen = (v) => v === 0 || (v < BYGGDA_VANINGAR && (allaVaningar() || vaningKlar(v - 1)));
// en bana är öppen när våningen är öppen och förra banan på våningen är klar
export function banaOppen(nr) {
  if (nr < 0 || nr >= ANTAL_BANOR) return false;
  const v = Math.floor(nr / PER_VANING);
  if (!vaningOppen(v)) return false;
  return nr % PER_VANING === 0 || klar(nr - 1);
}
// nästa bana att spela: den första öppna som inte är klar (annars den sista)
export function nastaBana() {
  for (let i = 0; i < ANTAL_BANOR; i++) if (banaOppen(i) && !klar(i)) return i;
  return ANTAL_BANOR - 1;
}
export function stjarnorFor(delar, par) { return delar <= par ? 3 : delar <= par + 2 ? 2 : 1; }

// ---------- erbjudanden ----------
// Banbyggarens låda (startpaketet, G2) erbjuds efter bana 8 (variant b: bana 6), eller när samma bana har körts fem
// gånger utan att klaras. Skylten på kvarnen visas i 72 timmar; lådan finns alltid kvar i butiken till samma pris
export function ladaErbjudande(fast = false) {
  if (ager('lada') || obegransat()) return null;
  if (!S.erbj.lada && (antalKlara() >= (S.ab === 'b' ? 6 : 8) || fast)) { S.erbj.lada = Date.now(); spara(); }
  if (!S.erbj.lada) return null;
  const kvar = S.erbj.lada + 72 * 3600e3 - Date.now();
  return kvar > 0 ? kvar : null;
}
export const mastareTot = () => Object.keys(S.mastare || {}).length;
// månadens kula: man1–man12 efter månaden i dag
export const manadSkal = (t = Date.now()) => 'man' + (new Date(t).getMonth() + 1);
// dagens bana klarad första gången i dag: räkna dagarna (de behöver inte komma i rad)
export function dagensSvit() {
  const d = idag();
  if (S.dsvit.sista === d) return S.dsvit.n;
  S.dsvit = { n: S.dsvit.n + 1, sista: d };
  S.dagensAntal = (S.dagensAntal || 0) + 1;   // alla dagliga banor (Game Center-prestationen, rapporten s7)
  return S.dsvit.n;
}

// ---------- gratis ledtrådar för det man klarar ----------
// var femte klarad bana ger ledtrådar. Räknas på antalet klara banor, så att den som redan
// har klarat banor före uppdateringen får allt i efterhand. → { banor, led } eller null
export function banbeloning() {
  const n = Math.floor(antalKlara() / 5);
  if (S.mil >= n) return null;
  let led = 0;
  while (S.mil < n) led += ++S.mil % 3 ? LEDGAVA.var5 : LEDGAVA.var15;
  S.ledtradar += led; spara(true);
  return { banor: n * 5, led };
}
// Brams gratis hjälp: ska han visa en del nu? (räknas per bana: S.missar och S.bramHjalp)
export function bramDags(nr) {
  const m = (S.missar || {})[nr] || 0, fatt = (S.bramHjalp || {})[nr] || 0;
  return m >= BRAM.forsta + BRAM.sedan * fatt;
}
