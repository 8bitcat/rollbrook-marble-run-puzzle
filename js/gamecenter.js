// Rollbrook – Game Center (rapporten s7): veckans topplista för dagens bana, stjärnor totalt och fyra prestationer.
// Pluginen är vår egen (app/plugins/game-center, samma som mobilfabrikens med prestationer till) och finns i appen
// från bygge 1.0.1. I 1.0-bygget och på webben gör allt här ingenting, så självuppdateringen fungerar i alla byggen.
// Inloggningen är tyst: den frågas först när spelaren har klarat tre banor, och bara en gång per start.
// Id:na finns i App Store Connect (tools/asc-gamecenter.mjs skapar dem).
import { S, antalKlara, stjarnorTot, mastareTot, klar } from './lager.js';
import { PER_VANING } from './data.js';

const P0 = 'io.eightbitcat.rollbrook.';
export const LISTOR = { vecka: P0 + 'topp.vecka', stjarnor: P0 + 'topp.stjarnor' };
export const PRESTATIONER = { hjulhuset: P0 + 'pr.hjulhuset', dagens10: P0 + 'pr.dagens10', mastare10: P0 + 'pr.mastare10', hela: P0 + 'pr.helakvarnen' };
const NYCKEL = 'rollbrook.gc';

const plugin = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.GameCenter || null : null; } catch { return null; } };
let inloggad = false, fragat = false;
export const gcFinns = () => !!plugin();

export async function loggaIn() {
  const P = plugin(); if (!P || fragat) return inloggad;
  fragat = true;
  try { inloggad = !!(await P.loggaIn())?.inloggad; } catch { inloggad = false; }
  if (inloggad) globalThis.stats8?.h?.('gc_inloggad');
  return inloggad;
}

const las = () => { try { return JSON.parse(localStorage.getItem(NYCKEL) || '{}') || {}; } catch { return {}; } };
const spara = (b) => { try { localStorage.setItem(NYCKEL, JSON.stringify(b)); } catch { /* fullt */ } };
const vecka = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); };

// efter varje vunnen bana (och dagens bana med dagens poäng): skicka det som blivit bättre och de nya prestationerna
export async function kolla({ dagensPoang = null } = {}) {
  const P = plugin(); if (!P) return;
  if (!inloggad) { if (!fragat && antalKlara() >= 3) await loggaIn(); if (!inloggad) return; }
  const b = las(), nya = [];
  const st = stjarnorTot();
  if (st > (b.stjarnor || 0)) nya.push(['stjarnor', st, () => { b.stjarnor = st; }]);
  // veckans lista: Game Center nollar den varje måndag (återkommande topplista), så bästa poängen per vecka skickas
  if (dagensPoang != null) { const v = vecka(); if (b.vecka !== v || dagensPoang > (b.veckaP || 0)) nya.push(['vecka', dagensPoang, () => { b.vecka = v; b.veckaP = dagensPoang; }]); }
  for (const [id, poang, ok] of nya) {
    try { await P.skickaPoang({ lista: LISTOR[id], poang }); ok(); } catch { /* försöker igen nästa gång */ }
  }
  // prestationerna: hela eller inget (100 %), en gång var
  const hjul = Array.from({ length: PER_VANING }, (_, i) => (S.stjarnor[i] || 0) >= 3).every(Boolean);
  const klara = { hjulhuset: hjul, dagens10: (S.dagensAntal || 0) >= 10, mastare10: mastareTot() >= 10, hela: Array.from({ length: PER_VANING * 6 }, (_, i) => klar(i)).every(Boolean) };
  b.pr = b.pr || {};
  for (const [k, ok] of Object.entries(klara)) {
    if (!ok || b.pr[k]) continue;
    try { await P.prestation({ id: PRESTATIONER[k], procent: 100 }); b.pr[k] = true; globalThis.stats8?.h?.('gc_' + k); } catch { /* nästa gång */ }
  }
  spara(b);
}

export async function visa(lage) {
  const P = plugin(); if (!P) return false;
  if (!inloggad) { fragat = false; await loggaIn(); }
  if (!inloggad) return false;
  try { await P.visa(lage === 'prestationer' ? { lage } : { lista: LISTOR[lage] || LISTOR.vecka }); return true; } catch { return false; }
}
