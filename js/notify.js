// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server rollbrook.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: svampboden är full, dagens dykning har öppnat (vid den tid man
//   brukar spela, texterna roterar), en räddning för sviten på kvällen och en sista efter 3 och 7 dagar.
//   Högst 2 per dag, aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första hemkomsten: först spelets egen ruta (rutor.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «din kompis nådde lager 7 i dag».
import { T, SPRAK, tal } from './sprak.js';
import { S, svitNu, idag, bodFullTid, bodTak } from './lager.js';
import { vanner } from './vanner.js';

const KEY = 'rollbrook.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { bod: 401, dag: 402, svit: 403, back3: 404, back7: 405 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const DAGTEXT = [
  ['Today\'s daily dive is open. A brand new cave, the same for everyone.', 'Dagens dykning har öppnat. En helt ny grotta, samma för alla.'],
  ['Pim has polished the drill and packed snacks. Ready for today\'s dive?', 'Pim har putsat borren och packat matsäck. Redo för dagens dykning?'],
  ['Something is glittering deep down in today\'s cave.', 'Något glittrar långt ner i dagens grotta.'],
  ['A new top list day! How deep can you dig today?', 'En ny dag på topplistan! Hur djupt kommer du i dag?'],
  ['Granny has baked honey cake. Grab a slice and dig!', 'Mormor har bakat honungskaka. Ta en bit och gräv!'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], grav = S.svit.sista === idag(), sn = svitNu(), h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(now / DAY);
  if (S.stugor.bod > 0) { const t = bodFullTid(); if (t > now + 20 * 60e3) out.push({ id: IDS.bod, prio: 0, t, body: T(['The mushroom shed is full: {0} glimmer is waiting for you.', 'Svampboden är full: {0} glimmer väntar på dig.'], tal(bodTak())) }); }
  if (sn >= 2) out.push({ id: IDS.svit, prio: 0, t: at(grav ? 1 : 0, 20, 15), body: T(['You have dug {0} days in a row. One dive tonight keeps the streak going.', 'Du har grävt {0} dagar i rad. En dykning i kväll håller sviten vid liv.'], sn) });
  out.push({ id: IDS.dag, prio: 1, t: at(1, h, 5), body: T(DAGTEXT[(dayNo + 1) % DAGTEXT.length]) });
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: T(['The shed is overflowing and the critters are getting bold. Pim misses you!', 'Boden svämmar över och krypen blir kaxiga. Pim saknar dig!']) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: T(['Granny says the deep layers are glowing again. Time for a dive?', 'Mormor säger att de djupa lagren lyser igen. Dags för en dykning?']) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Rollbrook'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > now && n.t < now + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: n.id === IDS.bod ? 'bod' : 'dagens' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: S.nick, sprak: SPRAK, rang: S.djupast | 0, streak: svitNu(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; N.on = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.extra?.djup || 'dagens'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'vanner'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
