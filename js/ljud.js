// Rollbrook – ljud och musik. Ljudeffekterna är AI-gjorda (Stable Audio) och laddas som m4a; saknas en fil spelas
// en liten syntesversion i stället. Musiken (ACE-Step) går som en slinga per plats och tonas över vid byte.
// Musik och ljud har var sin volym (inställningarna).
import { S, spara } from './lager.js';

const SFX = ['tap', 'open', 'close', 'buy', 'gift', 'unlock', 'build', 'dig', 'hit', 'pop', 'plop', 'levelup', 'hurt', 'lamp',
  'crystal', 'quake', 'spark', 'warn', 'boss', 'bossdown', 'deeper', 'win', 'lose', 'collect', 'pim_glad'];
// spelets händelser → ljudfil
const ALIAS = {
  grav: 'dig', valt: 'tap', val: 'levelup', forstaNiva: 'levelup', ont: 'hurt', varning: 'warn', svarm: 'warn', elit: 'warn',
  vakt: 'boss', besegrad: 'bossdown', djupare: 'deeper', hugg: 'hit', slunga: 'hit', skalv: 'quake', kristall: 'crystal',
  lampa: 'lamp', gnista: 'spark', mat: 'collect', magnet: 'collect', kista: 'gift', 'sköld': 'unlock', kop: 'buy', bygg: 'build',
  gava: 'gift', glad: 'pim_glad', vinst: 'win', forlust: 'lose',
};
// hur ofta samma ljud får spelas (sekunder) – så att hundra kryp som dör inte blir ett vrål
const SPARR = { pop: 0.05, plop: 0.04, hit: 0.07, lamp: 0.25, spark: 0.08, crystal: 0.08, collect: 0.12, hurt: 0.3 };
const VOL = { pop: 0.45, plop: 0.35, hit: 0.4, lamp: 0.65, spark: 0.4, tap: 0.6, collect: 0.6 };

let ac = null, master = null;
const buf = {}, senast = {};
const AC = window.AudioContext || window.webkitAudioContext;

export function vacka() {
  if (!AC) return;
  if (!ac) {
    ac = new AC(); master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    for (const n of SFX) ladda(n);
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  if (onskad && !spelar) musik(onskad, true);
}
async function ladda(n) {
  try {
    const r = await fetch(`audio/sfx/${n}.m4a`);
    // Capacitor svarar status 0 på lokala filer
    if (!r.ok && r.status !== 0) throw new Error(r.status);
    const ab = await r.arrayBuffer();
    if (!ab.byteLength) throw new Error('tom');
    buf[n] = await new Promise((ok, fel) => ac.decodeAudioData(ab, ok, fel));
  } catch { /* syntesen tar över */ }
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

// syntesversionen: korta, mjuka toner (fyrkant/triangel), samma karaktär som AI-ljuden
const SYN = {
  tap: [['triangle', 660, 880, 0.05]], open: [['triangle', 440, 660, 0.09]], close: [['triangle', 600, 380, 0.08]],
  buy: [['square', 660, 660, 0.06], ['square', 990, 990, 0.1, 0.07]], gift: [['triangle', 520, 1040, 0.25]],
  unlock: [['square', 523, 523, 0.07], ['square', 659, 659, 0.07, 0.08], ['square', 784, 784, 0.12, 0.16]],
  build: [['square', 140, 90, 0.08], ['square', 160, 100, 0.08, 0.12]], dig: [['sawtooth', 120, 60, 0.18]],
  hit: [['square', 220, 110, 0.05]], pop: [['triangle', 500, 180, 0.06]], plop: [['sine', 900, 1300, 0.05]],
  levelup: [['square', 523, 523, 0.08], ['square', 659, 659, 0.08, 0.08], ['square', 1046, 1046, 0.18, 0.16]],
  hurt: [['sawtooth', 300, 120, 0.15]], lamp: [['sine', 1200, 900, 0.06]], crystal: [['triangle', 1568, 2093, 0.08]],
  quake: [['sawtooth', 80, 40, 0.3]], spark: [['square', 1800, 600, 0.04]], warn: [['square', 440, 440, 0.12], ['square', 440, 440, 0.12, 0.2]],
  boss: [['sawtooth', 110, 70, 0.6]], bossdown: [['square', 392, 196, 0.3], ['triangle', 523, 1046, 0.4, 0.3]],
  deeper: [['triangle', 330, 165, 0.4]], win: [['square', 523, 523, 0.1], ['square', 659, 659, 0.1, 0.1], ['square', 784, 784, 0.1, 0.2], ['square', 1046, 1046, 0.3, 0.3]],
  lose: [['triangle', 392, 196, 0.5]], collect: [['triangle', 880, 1320, 0.07]], pim_glad: [['sine', 700, 1100, 0.08], ['sine', 900, 1400, 0.08, 0.1]],
};
function synt(n, vol) {
  for (const [typ, f0, f1, d, start = 0] of SYN[n] || []) {
    const o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime + start;
    o.type = typ; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.18 * vol, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn).connect(master); o.start(t); o.stop(t + d + 0.02);
  }
}

// ---------- musiken: <audio>-slingor, tonas över på 1 s ----------
let onskad = null, spelar = null;
const spelare = {};
function el(n) {
  if (!spelare[n]) { const a = new Audio(`audio/music/${n}.m4a`); a.loop = true; a.preload = 'auto'; a.volume = 0; spelare[n] = a; }
  return spelare[n];
}
export function musik(n, tvinga = false) {
  if (n === onskad && !tvinga && spelar === n) return;
  onskad = n;
  if (!ac) return;           // börjar vid första trycket (iOS kräver det)
  const gammal = spelar && spelar !== n ? spelare[spelar] : null;
  spelar = n;
  const a = el(n);
  if (S.ljud.musik > 0) { a.play().catch(() => { spelar = null; }); }
  tona(a, S.ljud.musik * 0.55, gammal);
}
let toning = null;
function tona(ny, mal, gammal) {
  clearInterval(toning);
  const steg = 20;
  let i = 0;
  const g0 = gammal ? gammal.volume : 0, n0 = ny.volume;
  toning = setInterval(() => {
    i++;
    const k = i / steg;
    ny.volume = Math.max(0, Math.min(1, n0 + (mal - n0) * k));
    if (gammal) gammal.volume = Math.max(0, g0 * (1 - k));
    if (i >= steg) { clearInterval(toning); if (gammal) { gammal.pause(); gammal.currentTime = 0; } }
  }, 50);
}
export function vaxlaMusik() {
  S.ljud.musik = S.ljud.musik > 0 ? 0 : 0.7; spara();
  if (spelar) { const a = spelare[spelar]; if (S.ljud.musik > 0) { a.play().catch(() => {}); tona(a, S.ljud.musik * 0.55); } else a.pause(); }
  else if (onskad) musik(onskad, true);
}
export function vaxlaLjud() { S.ljud.ljud = S.ljud.ljud > 0 ? 0 : 1; spara(); spela('tap'); }
// appen i bakgrunden: tyst
export function tyst(av) {
  if (!ac) return;
  if (av) { ac.suspend().catch(() => {}); if (spelar) spelare[spelar].pause(); }
  else { ac.resume().catch(() => {}); if (spelar && S.ljud.musik > 0) spelare[spelar].play().catch(() => {}); }
}
