// Rollbrook – en bana: delarna spelaren lagt ut, lådan, ångra, ledtrådar och körningen (fysiken i fysik.js).
import { KOL, RAD, upptagen, nyVarld, steg, resultat, ROTERBAR, STEG_PER_S } from './fysik.js';
import { BANOR, DAGENS } from './banor.js';
import { TECKEN_TYP, LADORDNING } from './data.js';
import { S, spara, idag } from './lager.js';

export const SP = {
  nr: 0, dagens: false, verkstad: false, bana: null, delar: [], historik: [], laget: 'bygg', V: null, spar: [], res: null,
  hjalp: [], fart: 1, ack: 0, tid: 0, korningar: 0,
};
let vid = () => {};
export const vidHandelse = (f) => { vid = f; };

export function dagNr(d = idag()) { return Math.floor(Date.parse(d + 'T12:00:00Z') / 864e5); }
export const dagensBana = () => DAGENS[((dagNr() % DAGENS.length) + DAGENS.length) % DAGENS.length];

// verkstad = en bana utan mål (rapporten s2): main.js bygger den med de delar spelaren har låst upp
export function startaBana(nr, { dagens = false, verkstad = null } = {}) {
  SP.nr = nr; SP.dagens = dagens; SP.verkstad = !!verkstad;
  SP.bana = verkstad || (dagens ? dagensBana() : BANOR[nr]);
  const sparat = verkstad ? (verkstad.kompis ? null : S.verkstad) : dagens ? (S.dagens.datum === idag() ? S.dagens.sparat : null) : S.sparat[nr];
  SP.delar = (sparat || []).map((d) => ({ ...d })).filter((d) => !upptagen(SP.bana, d.k, d.r));
  SP.historik = []; SP.hjalp = []; SP.laget = 'bygg'; SP.V = null; SP.spar = []; SP.res = null; SP.fart = 1;
  SP.korningar = 0;
  vid('start', { nr, dagens });
}
function sparaUtlagt() {
  const kopia = SP.delar.map(({ t, k, r, hjalp }) => ({ t, k, r, hjalp }));
  if (SP.verkstad) { if (!SP.bana.kompis) S.verkstad = kopia; } else if (SP.dagens) { S.dagens.sparat = kopia; } else S.sparat[SP.nr] = kopia;
  spara();
}
function minns() { SP.historik.push(JSON.stringify(SP.delar)); if (SP.historik.length > 60) SP.historik.shift(); }

// ---------- lådan ----------
export const ladan = () => SP.bana?.lada || {};
export const ladTyper = () => LADORDNING.filter((t) => ladan()[t]);
export const kvar = (typ) => (ladan()[typ] || 0) - SP.delar.filter((d) => TECKEN_TYP[d.t] === typ).length;
export const delPa = (k, r) => SP.delar.findIndex((d) => d.k === k && d.r === r);
export const ledig = (k, r, utom = -1) => !upptagen(SP.bana, k, r) && SP.delar.every((d, i) => i === utom || d.k !== k || d.r !== r);
export const forstaTecken = { ramp: 'r', tratt: 'v', studs: 'o', vaxel: 'x', magnet: 'm', hiss: 'h', tunnel: 'u', kugg: 'k', SR: 'R', SB: 'B', SG: 'G', SY: 'Y' };

// den andra tunneln man lägger blir en utgång (den första en ingång), så att ett par fungerar direkt
export const nastaTecken = (typ) => typ === 'tunnel' && SP.delar.filter((d) => d.t === 'u').length > SP.delar.filter((d) => d.t === 'U').length ? 'U' : forstaTecken[typ];
export function lagg(typ, k, r, t) {
  if (SP.laget !== 'bygg' || kvar(typ) <= 0 || !ledig(k, r)) return false;
  minns();
  SP.delar.push({ t: t || nastaTecken(typ), k, r });
  rensaSpar(); sparaUtlagt(); vid('lagd', { typ, k, r });
  return true;
}
export function flytta(i, k, r) {
  if (SP.laget !== 'bygg' || !SP.delar[i]) return false;
  if (SP.delar[i].k === k && SP.delar[i].r === r) return false;
  if (!ledig(k, r, i)) return false;
  minns();
  SP.delar[i].k = k; SP.delar[i].r = r; SP.delar[i].hjalp = false;
  rensaSpar(); sparaUtlagt(); vid('lagd', { typ: TECKEN_TYP[SP.delar[i].t], k, r });
  return true;
}
export function taBort(i) {
  if (SP.laget !== 'bygg' || !SP.delar[i]) return false;
  minns();
  SP.delar.splice(i, 1);
  rensaSpar(); sparaUtlagt(); vid('borttagen');
  return true;
}
export function rotera(i) {
  const d = SP.delar[i];
  if (SP.laget !== 'bygg' || !d || !ROTERBAR[d.t]) return false;
  minns();
  d.t = ROTERBAR[d.t]; d.hjalp = false;
  rensaSpar(); sparaUtlagt(); vid('roterad');
  return true;
}
export function angra() {
  if (SP.laget !== 'bygg' || !SP.historik.length) return false;
  SP.delar = JSON.parse(SP.historik.pop());
  rensaSpar(); sparaUtlagt(); vid('angrad');
  return true;
}
export function rensa() {
  if (SP.laget !== 'bygg' || !SP.delar.length) return false;
  minns();
  SP.delar = [];
  rensaSpar(); sparaUtlagt(); vid('rensad');
  return true;
}
// spåren från förra körningen visas tills man ändrar något
function rensaSpar() { SP.spar = []; }

// ---------- ledtråd: lägger ut nästa del ur lösningen på rätt plats ----------
const stammer = (l) => SP.delar.some((d) => d.k === l[1] && d.r === l[2] && d.t === l[0]);
export const losningLigger = () => !!SP.bana.losning?.length && SP.bana.losning.every(stammer);
export function ledtrad() {
  if (SP.laget !== 'bygg') return null;
  const los = SP.bana.losning || [];
  const nasta = los.find((l) => !stammer(l));
  if (!nasta) return 'klar';
  const [t, k, r] = nasta, typ = TECKEN_TYP[t];
  minns();
  // det som ligger i vägen flyttas tillbaka till lådan
  const i = delPa(k, r);
  if (i >= 0) SP.delar.splice(i, 1);
  // saknas delen i lådan: ta tillbaka en av samma typ som ligger fel
  if (kvar(typ) <= 0) {
    const fel = SP.delar.findIndex((d) => TECKEN_TYP[d.t] === typ && !los.some((l) => l[1] === d.k && l[2] === d.r && l[0] === d.t));
    if (fel >= 0) SP.delar.splice(fel, 1);
  }
  if (kvar(typ) <= 0) return null;
  SP.delar.push({ t, k, r, hjalp: true });
  SP.hjalp.push({ k, r, t0: performance.now() });
  rensaSpar(); sparaUtlagt(); vid('ledtrad', { k, r });
  return { k, r };
}

// ---------- körningen ----------
// repris = rapportens s3: samma bana körs igen för inspelningen och räknas inte som ett försök
export function kor({ repris = false } = {}) {
  if (SP.laget !== 'bygg') return;
  const M = window.Matter;
  SP.V = nyVarld(M, SP.bana, SP.delar.map(({ t, k, r }) => ({ t, k, r })));
  SP.laget = 'kor'; SP.ack = 0; SP.tid = 0; SP.res = null; SP.spar = []; SP.fart = 1;
  if (!repris) {
    SP.korningar++;
    if (!SP.dagens && !SP.verkstad) { S.korningar[SP.nr] = (S.korningar[SP.nr] || 0) + 1; }
    S.korTot++; spara();
  }
  vid('kor', { repris });
}
export function stoppa() {
  if (SP.laget === 'bygg') return;
  SP.laget = 'bygg'; SP.V = null; SP.res = null;
  vid('stopp');
}
export function vaxlaFart() { SP.fart = SP.fart === 1 ? 2 : SP.fart === 2 ? 4 : 1; }

export function uppdatera(dt) {
  if (SP.laget !== 'kor' || !SP.V) return;
  const V = SP.V;
  SP.ack += dt * SP.fart;
  let n = 0;
  while (SP.ack >= 1 / STEG_PER_S && !V.klar && n < 40) {
    SP.ack -= 1 / STEG_PER_S; n++;
    steg(V);
    // spåret: var fjärde steg, högst 220 punkter per kula
    if (V.steg % 4 === 0) for (const k of V.kulor) if (!k.ute) {
      const s = SP.spar[k.k] || (SP.spar[k.k] = { f: k.farg, p: [] });
      if (s.p.length < 220) s.p.push(Math.round(k.b.position.x), Math.round(k.b.position.y));
    }
    for (const h of V.handelser) vid(h[0], { k: h[1], a: h[2], b: h[3] });
    V.handelser.length = 0;
  }
  if (V.klar && !SP.res) {
    SP.res = resultat(V);
    SP.res.delar = SP.delar.length;
    SP.laget = 'klar';
    vid(SP.res.klar ? 'vinst' : 'miss', SP.res);
  }
}
// ritningen som jämförs när en löst verkstadsbana ska delas (samma delar på samma platser, i vilken ordning som helst)
export const ritning = (delar = SP.delar) => delar.map(({ t, k, r }) => t + k + ',' + r).sort().join(';');
export const kulor = () => SP.V?.kulor || [];
export const vaxlar = () => SP.V?.vaxlar || [];
export const kuggar = () => SP.V?.kuggar || [];
export { KOL, RAD };
