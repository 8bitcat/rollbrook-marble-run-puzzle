// Rollbrook – ljud och musik. Ljudeffekterna kan komma som m4a (audio/sfx/<namn>.m4a); saknas en fil spelas en liten
// syntesversion i stället. Musiken kan vara en m4a-slinga per plats (audio/music/<namn>.m4a); saknas den spelar en
// egen syntslinga (mjuk luta + bas, pentatonisk) så att spelet aldrig är tyst. Musik och ljud har var sin volym.
import { S, spara } from './lager.js';

const SFX = ['tap', 'open', 'close', 'buy', 'gift', 'unlock', 'place', 'flip', 'remove', 'hint', 'go', 'drop', 'roll',
  'clink', 'boing', 'switch', 'zap', 'whoosh', 'splash', 'cup', 'wrong', 'win', 'miss', 'star'];
const ALIAS = { kop: 'buy', gava: 'gift', vinst: 'win', lagd: 'place', roterad: 'flip' };
// hur ofta samma ljud får spelas (sekunder), så att tio kulor i en ränna inte blir ett vrål
const SPARR = { roll: 0.06, clink: 0.05, boing: 0.05, switch: 0.05, cup: 0.04, drop: 0.08, whoosh: 0.08, splash: 0.1 };
const VOL = { roll: 0.35, clink: 0.5, tap: 0.6, drop: 0.5, cup: 0.8 };

let ac = null, master = null, musGain = null;
const buf = {}, senast = {};
const AC = window.AudioContext || window.webkitAudioContext;

export function vacka() {
  if (!AC) return;
  if (!ac) {
    ac = new AC(); master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    musGain = ac.createGain(); musGain.gain.value = 0; musGain.connect(master);
    for (const n of SFX) ladda(n);
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  if (onskad && !spelar) musik(onskad, true);
}
async function hamta(url) {
  const r = await fetch(url);
  if (!r.ok && r.status !== 0) throw new Error(r.status);   // Capacitor svarar status 0 på lokala filer
  const ab = await r.arrayBuffer();
  if (!ab.byteLength) throw new Error('tom');
  return ab;
}
async function ladda(n) {
  try { const ab = await hamta(`audio/sfx/${n}.m4a`); buf[n] = await new Promise((ok, fel) => ac.decodeAudioData(ab, ok, fel)); } catch { /* syntesen tar över */ }
}

export function spela(namn, o = {}) {
  if (!ac || S.ljud.ljud <= 0) return;
  const n = ALIAS[namn] || namn;
  if (!SFX.includes(n)) return;
  const nu = ac.currentTime;
  if (senast[n] && nu - senast[n] < (SPARR[n] ?? 0.03)) return;
  senast[n] = nu;
  const vol = (o.vol ?? 1) * (VOL[n] ?? 0.8) * S.ljud.ljud;
  if (buf[n]) {
    const s = ac.createBufferSource(), gn = ac.createGain();
    s.buffer = buf[n]; s.playbackRate.value = o.ton ?? (0.94 + Math.random() * 0.12);
    gn.gain.value = vol; s.connect(gn).connect(master); s.start();
    return;
  }
  synt(n, vol);
}

// syntesversionen: korta, mjuka toner. [vågform, från Hz, till Hz, längd, start]
const SYN = {
  tap: [['triangle', 660, 880, 0.05]], open: [['triangle', 440, 660, 0.09]], close: [['triangle', 600, 380, 0.08]],
  buy: [['square', 660, 660, 0.06], ['square', 990, 990, 0.1, 0.07]], gift: [['triangle', 520, 1040, 0.25]],
  unlock: [['square', 523, 523, 0.07], ['square', 659, 659, 0.07, 0.08], ['square', 784, 784, 0.12, 0.16]],
  place: [['triangle', 220, 160, 0.06], ['square', 900, 700, 0.02]], flip: [['triangle', 500, 750, 0.05]],
  remove: [['triangle', 400, 200, 0.08]], hint: [['sine', 880, 1320, 0.12], ['sine', 1320, 1760, 0.12, 0.1]],
  go: [['square', 392, 392, 0.06], ['square', 523, 523, 0.1, 0.07]], drop: [['sine', 1400, 700, 0.05]],
  roll: [['triangle', 180, 150, 0.04]], clink: [['sine', 2400, 2200, 0.05], ['sine', 3100, 3000, 0.04]],
  boing: [['sine', 220, 660, 0.12]], switch: [['square', 700, 500, 0.03], ['triangle', 300, 250, 0.04, 0.02]],
  zap: [['sawtooth', 300, 1200, 0.08]], whoosh: [['triangle', 900, 200, 0.18]], splash: [['sawtooth', 600, 90, 0.2]],
  cup: [['sine', 1046, 1046, 0.08], ['sine', 1568, 1568, 0.12, 0.05]], wrong: [['square', 260, 200, 0.12]],
  win: [['square', 523, 523, 0.1], ['square', 659, 659, 0.1, 0.1], ['square', 784, 784, 0.1, 0.2], ['square', 1046, 1046, 0.3, 0.3]],
  miss: [['triangle', 392, 330, 0.18], ['triangle', 330, 262, 0.3, 0.18]], star: [['triangle', 1320, 1760, 0.1]],
};
function synt(n, vol) {
  for (const [typ, f0, f1, d, start = 0] of SYN[n] || []) ton(typ, f0, f1, d, ac.currentTime + start, 0.18 * vol, master);
}
function ton(typ, f0, f1, d, t, v, ut) {
  const o = ac.createOscillator(), gn = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(gn).connect(ut); o.start(t); o.stop(t + d + 0.02);
}

// ---------- musiken ----------
// En m4a-slinga om den finns, annars syntslingan. Platser: kvarn, bygga, loftet, stenen.
let onskad = null, spelar = null;
const filer = {}, saknas = {};
const SLINGA = {   // tonart (MIDI-grundton), tempo (BPM), ackordföljd (steg i durskalan)
  kvarn: { rot: 60, bpm: 84, ack: [0, 5, 3, 4] }, bygga: { rot: 62, bpm: 76, ack: [0, 3, 4, 0] },
  loftet: { rot: 57, bpm: 80, ack: [0, 4, 5, 3] }, stenen: { rot: 55, bpm: 72, ack: [0, 5, 1, 4] },
};
const DUR = [0, 2, 4, 5, 7, 9, 11], PENTA = [0, 2, 4, 7, 9];
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
let synTimer = null, synSteg = 0, synNasta = 0, synSlinga = null;
function synStart(n) {
  synSlinga = SLINGA[n] || SLINGA.kvarn; synSteg = 0; synNasta = ac.currentTime + 0.1;
  clearInterval(synTimer); synTimer = setInterval(synTick, 60);
}
function synStopp() { clearInterval(synTimer); synTimer = null; }
function synTick() {
  if (!ac || ac.state !== 'running') return;
  const s = synSlinga, attond = 30 / s.bpm;
  while (synNasta < ac.currentTime + 0.25) {
    const takt = Math.floor(synSteg / 8) % s.ack.length, i = synSteg % 8, grad = s.ack[takt];
    const bas = s.rot - 12 + DUR[grad % 7];
    if (i === 0 || i === 4) ton('triangle', hz(bas), hz(bas), attond * 3.6, synNasta, 0.16, musGain);
    // lutan: ackordtoner uppåt, med ett pentatoniskt utsmyckningsfall var fjärde takt (bestämt av steget, inte slump)
    const ackord = [0, 2, 4].map((k) => s.rot + DUR[(grad + k) % 7] + ((grad + k) >= 7 ? 12 : 0));
    const monster = [0, 1, 2, 1, 0, 2, 1, 2];
    let m = ackord[monster[i]] + (i >= 4 ? 12 : 0);
    if (takt === s.ack.length - 1 && i >= 6) m = s.rot + 12 + PENTA[(synSteg >> 1) % 5];
    if (i !== 3 && i !== 7) ton('sine', hz(m), hz(m), attond * 1.8, synNasta, 0.07, musGain);
    synSteg++; synNasta += attond;
  }
}
function fil(n) {
  if (!filer[n]) { const a = new Audio(`audio/music/${n}.m4a`); a.loop = true; a.preload = 'auto'; a.volume = 0; a.onerror = () => { saknas[n] = true; if (spelar === n) byt(n); }; filer[n] = a; }
  return filer[n];
}
function byt(n) {
  for (const [k, a] of Object.entries(filer)) if (k !== n || saknas[n]) { a.pause(); a.volume = 0; }
  synStopp();
  const v = S.ljud.musik * 0.55;
  if (saknas[n]) {
    musGain.gain.cancelScheduledValues(ac.currentTime); musGain.gain.setTargetAtTime(v, ac.currentTime, 0.4);
    if (v > 0) synStart(n);
    return;
  }
  musGain.gain.setTargetAtTime(0, ac.currentTime, 0.2);
  const a = fil(n);
  if (v > 0) a.play().catch(() => { saknas[n] = true; byt(n); });
  a.volume = v;
}
export function musik(n, tvinga = false) {
  if (n === onskad && !tvinga && spelar === n) return;
  onskad = n;
  if (!ac) return;           // börjar vid första trycket (iOS kräver det)
  spelar = n;
  byt(n);
}
export function vaxlaMusik() {
  S.ljud.musik = S.ljud.musik > 0 ? 0 : 0.7; spara();
  if (!ac) return;
  if (S.ljud.musik > 0) { if (onskad) { spelar = onskad; byt(onskad); } }
  else { synStopp(); musGain.gain.setTargetAtTime(0, ac.currentTime, 0.1); for (const a of Object.values(filer)) a.pause(); }
}
export function vaxlaLjud() { S.ljud.ljud = S.ljud.ljud > 0 ? 0 : 1; spara(); spela('tap'); }
// appen i bakgrunden: tyst
export function tyst(av) {
  if (!ac) return;
  if (av) { ac.suspend().catch(() => {}); if (spelar && filer[spelar]) filer[spelar].pause(); }
  else { ac.resume().catch(() => {}); if (spelar && !saknas[spelar] && filer[spelar] && S.ljud.musik > 0) filer[spelar].play().catch(() => {}); }
}
