// Rollbrook – start, bildrutan, styrspaken och allt som binder ihop byn, dykningen, rutorna, ljudet och appen.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP } from './config.js';
import { T, tal } from './sprak.js';
import { g, V, PAL, anpassa, rect, panel, skriv, textW, zonerKlara, pekskarm, pek, zonAv } from './skarm.js';
import * as RT from './ritning.js';
import { S, nySpelare, spara, markeraDag, speldagar, svitDyk, idag, bodFull, ladaErbjudande, ager } from './lager.js';
import { MILJO, KOP } from './data.js';
import { D, vidHandelse, startaDyk, uppdatera, styr, djupare, slut, avsluta, paus, miljoFor } from './dyk.js';
import { ritaDyk } from './dykvy.js';
import { ritaByn } from './byn.js';
import { R, visa, stang, oppen, ritaRuta, handlingar } from './rutor.js';
import * as ljud from './ljud.js';
import { ritaGuide, guideTryck, guideHandelse, guideHandlingar, guideAktiv, startaOm } from './guide.js';
import { startShop, buy, restore, priceText, canBuy } from './shop.js';
import { startNotify, canAsk, askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { happyMoment } from './rate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';

startaAppuppdatering();           // inom 15 s, annars rullar Capgo tillbaka
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }
if (!S.nick) { const a = ['Brave', 'Sleepy', 'Lucky', 'Tiny', 'Sunny', 'Mossy', 'Dusty', 'Merry', 'Gentle', 'Quick', 'Cozy', 'Bright'], b = ['Mole', 'Digger', 'Burrower', 'Pebble', 'Root', 'Lamp', 'Beetle', 'Truffle', 'Acorn', 'Clover']; S.nick = `${a[Math.floor(Math.random() * a.length)]} ${b[Math.floor(Math.random() * b.length)]} ${10 + Math.floor(Math.random() * 90)}`; spara(); }
// välkommen tillbaka (grundregel 15): en gåva efter 3, 7 eller 14 dagar borta
const borta = (() => { const sista = S.dagar[S.dagar.length - 1]; if (!sista || sista === idag()) return 0; return Math.round((new Date(idag() + 'T12:00') - new Date(sista + 'T12:00')) / 864e5); })();
markeraDag();
if (!S.sett.ab) { S.sett.ab = true; st8('ab_' + S.ab); spara(); }

const G = { var: 'byn', toast: null, vanLista: [], topp: null, fler: [], info: '' };
window.__G = G; window.__S = S; window.__D = D; window.__R = R;   // proven läser läget
const openUrl = (u) => { try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) B.open({ url: u }); else window.open(u, '_blank'); } catch { window.open(u, '_blank'); } };
function toast(s, f = PAL.vit) { G.toast = { s, f, t: performance.now() }; }

// ---------- musik efter plats ----------
function musikNu() {
  if (G.var === 'byn') return ljud.musik('byn');
  if (D.vakt && D.vakt.hp > 0) return ljud.musik('vakten');
  ljud.musik(MILJO[miljoFor(D.lager)].musik);
}

// ---------- dykningen ----------
function dyk({ lager = 1, dagens = false } = {}) {
  const forsta = S.dyk === 0 && !dagens;
  startaDyk({ lager: forsta ? 1 : lager, dagens, forsta });
  G.var = 'dyk';
  G.dragSum = 0;
  musikNu();
}
vidHandelse((typ, d) => {
  switch (typ) {
    case 'start': st8(d.dagens ? 'dagens_start' : 'dyk_start'); if (S.dyk === 0) st8('forsta_dyk'); break;
    case 'pop': ljud.spela('pop'); break;
    case 'plopp': ljud.spela('plop'); break;
    case 'vakt': ljud.spela('boss'); ljud.musik('vakten'); guideHandelse('vakt'); break;
    case 'besegrad': {
      ljud.spela('bossdown');
      const ny = d.lager > S.besegrad;
      S.besegrad = Math.max(S.besegrad, d.lager); S.djupast = Math.max(S.djupast, d.lager); spara();
      if (ny) { st8('vakt_' + d.lager); if (d.lager === 1) st8('forsta_vakt'); if (d.lager >= 2) happyMoment('vakt', speldagar()); }
      guideHandelse('besegrad');
      ljud.musik(MILJO[miljoFor(D.lager)].musik);
      break;
    }
    case 'valDjup': visa('djup', { lager: d.lager }); break;
    case 'djupare': ljud.spela('deeper'); S.djupast = Math.max(S.djupast, d.lager); spara(); musikNu(); break;
    case 'val': ljud.spela('levelup'); guideHandelse('val'); visa('val'); break;
    case 'slut': slutet(d); break;
    case 'valt': break;
    default: ljud.spela(typ);
  }
});
function slutet(res) {
  const forstaHem = S.dyk === 0;
  S.glimmer += res.glimmer; S.glimmerTot += res.glimmer; S.dyk++;
  if (res.hemma) S.klaraDyk++; else S.doda++;
  S.djupast = Math.max(S.djupast, res.lager);
  const rekord = res.lager > S.basta.lager || (res.lager === S.basta.lager && res.kryp > S.basta.kryp);
  if (rekord) S.basta = { lager: res.lager, tid: Math.round(res.tid), kryp: res.kryp };
  const sv = svitDyk();
  if (sv.ny && [3, 7, 14].includes(sv.n)) S.sett['svitny' + sv.n] = false;
  if (res.dagens) {
    const poang = res.besegrad * 1000 + res.kryp;
    S.dagens = { datum: idag(), gjord: true, lager: res.lager, poang };
    vanner.rapportera({ dag: idag(), stjarnor: res.lager, tips: Math.min(99999, poang), streak: sv.n, rang: S.djupast }).catch?.(() => {});
    st8('dagens_klar');
  }
  spara(true);
  ljud.spela(res.hemma ? 'win' : 'lose');
  st8(res.hemma ? 'dyk_hem' : 'dyk_foll');
  if (forstaHem) st8('forsta_hem');
  if (rekord && S.dyk > 1 && res.lager >= 3) happyMoment('rekord', speldagar());
  guideHandelse('slut');
  visa('slut', { res, rekord: rekord && S.dyk > 1 });
}
function tillByn() {
  avsluta(); G.var = 'byn'; musikNu();
  // skalbaggar som blivit upplåsta av sviten
  for (const n of [3, 7, 14]) if (S.svit.bast >= n && S.sett['svitny' + n] === false) {
    S.sett['svitny' + n] = true;
    const typ = { 3: 'skrapa', 7: 'pansar', 14: 'stjarnis' }[n];
    visa('beloning', { titel: T(['New beetle friend!', 'Ny skalbaggsvän!']), bild: RT.bagge(typ, 0), text: T(['{0} days in a row! A new beetle has moved into the stable.', '{0} dagar i rad! En ny skalbagge har flyttat in i stallet.'], n) });
  }
  if (canAsk() && S.dyk >= 1 && !S.sett.notisFragad) { S.sett.notisFragad = true; visa('notis'); }
  erbjudanden();
  spara();
}
// erbjudandena dyker upp en gång vid rätt tillfälle; sedan finns de kvar i butiken
function erbjudanden() {
  if (guideAktiv()) return;
  const kvar = ladaErbjudande();
  if (kvar && !S.erbj.ladaSedd) { S.erbj.ladaSedd = true; st8('erbjudande_visat'); st8('erbj_lada'); visa('erbjudande', { k: 'gravarlada', kvar: ladaErbjudande }); return; }
  if (S.besegrad >= 4 && !S.erbj.borr && !ager('kristallborr')) { S.erbj.borr = true; st8('erbjudande_visat'); st8('erbj_borr'); visa('erbjudande', { k: 'kristallborr' }); return; }
  if (S.dyk >= 2 && bodFull() && !S.erbj.bod && !ager('dubbelbod')) { S.erbj.bod = true; st8('erbjudande_visat'); st8('erbj_bod'); visa('erbjudande', { k: 'dubbelbod' }); }
}
window.__visa = visa; window.__stang = stang; window.__dyk = (o) => dyk(o); window.__V = V; window.__zon = zonAv;
window.__paus = () => { if (D.laget !== 'spel' || oppen()) return; paus(true); visa('paus'); };

// ---------- köpen ----------
async function kop(k) {
  if (ager(k)) return;
  st8('kop_tryck_' + k);
  const r = await buy(k);
  if (r === 'ok') { st8(`kop:${k}:d${speldagar()}`); kopt(k); }
  else if (r === 'web') visa('info', { titel: T(['In the app', 'I appen']), text: T(['Purchases are made in the iPhone and iPad app.', 'Köpen görs i appen på iPhone och iPad.']) });
  else if (r === 'pending') toast(T(['Waiting for approval…', 'Väntar på godkännande …']));
  else if (r === 'error') toast(T(['The purchase did not go through.', 'Köpet gick inte igenom.']), PAL.rod0);
}
function kopt(k) {
  ljud.spela('buy');
  if (R.namn === 'erbjudande' || R.namn === 'butik') stang();
  visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: 'gava', text: T(['{0} is yours. Happy digging!', '{0} är din. Lycka till i grottan!'], T(KOP[k].namn)) });
}

// ---------- rutornas handlingar ----------
handlingar({
  ljud: (n) => ljud.spela(n),
  visad: (namn) => {
    st8('ruta_' + namn);
    if (namn === 'butik') st8('butik_oppnad');
    if (namn === 'vanner') vanner.lista(idag()).then((l) => { G.vanLista = (l?.vanner || []); }).catch(() => {});
    if (namn === 'topp') { G.topp = null; vanner.topp(idag()).then((t) => { G.topp = t || { topp: [], cachad: true }; }).catch(() => { G.topp = { topp: [], cachad: true }; }); }
    if (namn === 'fler') hamtaFler();
  },
  stangd: (namn) => { if (namn === 'stuga' || namn === 'butik') erbjudanden(); },
  dyk, djupare: () => { djupare(); }, hem: (hemma, karnan) => slut(hemma, karnan), fortsatt: () => paus(false), geUpp: () => slut(false),
  tillByn,
  byggt: (k) => { ljud.spela('build'); st8('bygg_' + k); toast(T(['Built!', 'Byggt!']), PAL.gul0); },
  kopt: () => { ljud.spela('buy'); },
  saknas: () => { ljud.spela('warn'); toast(T(['Not enough glimmer yet.', 'Inte tillräckligt med glimmer än.']), PAL.rod0); },
  skordat: (n) => { ljud.spela('collect'); toast(`+${tal(n)} ` + T(['glimmer', 'glimmer']), PAL.gul0); st8('bod_skord'); },
  gava: (res) => { ljud.spela('gift'); st8('gava'); stang(); visa('beloning', { titel: T(['Daily gift', 'Dagens gåva']), ikon: 'gava', text: T(['+{0} glimmer! Come back tomorrow for the next card.', '+{0} glimmer! Kom tillbaka i morgon för nästa kort.'], tal(res.glimmer)) }); },
  pris: (k) => priceText(k), kop, aterstall: async () => { const n = await restore(false); if (n === 'web') toast(T(['Purchases are made in the app.', 'Köpen görs i appen.'])); else if (n === 'error') toast(T(['Could not reach the App Store.', 'Kunde inte nå App Store.']), PAL.rod0); else toast(n ? T(['Purchases restored!', 'Köpen återställda!']) : T(['No purchases to restore.', 'Inga köp att återställa.'])); },
  nollstall: async () => { const r = await vanner.nollstall(); toast(r.ok ? T(['Friend code erased. You got a new one.', 'Kompiskoden är raderad. Du har fått en ny.']) : T(['No connection right now.', 'Inget nät just nu.'])); st8('kod_nollstalld'); },
  minKod: () => vanner.kod(), bjudIn: () => { const k = vanner.kod(); if (k) { st8('bjud_in'); shareInvite(k); } else toast(T(['No connection right now.', 'Inget nät just nu.'])); },
  vanLista: () => G.vanLista,
  laggTill: async (kod) => { const r = await vanner.laggTill(kod); if (r?.ok) { G.vanLista = r.vanner || G.vanLista; toast(T(['Friend added!', 'Kompis tillagd!']), PAL.gul0); st8('van_tillagd'); } else toast({ kod: T(['No one has that code.', 'Ingen har den koden.']), egen: T(['That is your own code.', 'Det är din egen kod.']), full: T(['Your friend list is full.', 'Kompislistan är full.']) }[r?.fel] || T(['No connection right now.', 'Inget nät just nu.']), PAL.rod0); },
  topp: () => G.topp,
  vaxlaMusik: () => { ljud.vaxlaMusik(); musikNu(); }, vaxlaLjud: () => ljud.vaxlaLjud(),
  notisPa: () => notisOn(), vaxlaNotis: () => setNotis(!notisOn()),
  guide: () => { startaOm(); st8('guide_omstart'); },
  betyg: () => { st8('betyg_lank'); openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (k) => openUrl(WEB + (k === 'privacy' ? 'privacy.html' : 'support.html')),
  versionsrad: () => G.info || `Rollbrook ${VERSION}`,
  flerLista: () => G.fler, oppnaApp: (a) => { st8('fler_spel_tryck'); openUrl(a.url); },
  notisJa: () => { askOnce(); }, notisNej: () => declineAsk(),
});
guideHandlingar({ st8, klar: () => { toast(T(['You are ready! Dig deep, Pim!', 'Du är redo! Gräv djupt, Pim!']), PAL.gul0); } });

// «Fler spel från 8bitcat» (regel 3): App Store-listan från appar.8bitcat.io, reserv utan nät
const RESERV = [
  ['6818844405', 'Pixelcity: Life Sim'], ['6844266864', 'Add & Conquer'], ['6845627013', 'Kurvkungen'], ['6845551031', 'Survive the Sea'],
  ['6843474604', 'Moon Dust Inc'], ['6843512242', 'Last Fire: Survive the Night'], ['6839119728', 'Smartphone Empire: Tycoon'],
  ['6840295031', 'Imperium: Laws & Nations'], ['6843678986', '2011 Jupiter Incident Lite'], ['6846817380', 'Tinker Lane'],
];
const flerUrl = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=rollbrook-flerspel&mt=8`;
async function hamtaFler() {
  if (G.fler.length) return;
  const reserv = RESERV.map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg`, url: flerUrl(id) }));
  let lista = reserv;
  try { const l = await window.flerspel8?.hamta({ app: STATS_APP, bundle: BUNDLE, reserv }); if (l?.length) lista = l; } catch { /* reserven */ }
  G.fler = lista.map((a) => { const b = new Image(); b.src = a.ikon || `img/more/${a.id}.jpg`; return { ...a, url: flerUrl(a.id), bild: b }; });
}

// ---------- byn öppnar rutor ----------
function oppna(namn, data = {}) {
  if (namn === 'dagens' && S.dagens.datum === idag() && S.dagens.gjord) return visa('topp');
  visa(namn, data);
}

// ---------- styrspaken ----------
const spak = { aktiv: false, x0: 0, y0: 0, x: 0, y: 0 };
window.__spak = spak;
const SPAK_R = 22;
pekskarm({
  tryck: (id) => guideTryck(id),
  ljud: (n) => { ljud.vacka(); ljud.spela(n); },
  sparning: (typ, p) => {
    ljud.vacka();
    if (typ === 'ner') {
      if (G.var === 'dyk' && D.laget === 'spel' && !oppen() && (!pek.zon || pek.zon.id === 'guide_block')) Object.assign(spak, { aktiv: true, x0: p.x, y0: p.y, x: p.x, y: p.y });
    } else if (typ === 'drag' && spak.aktiv) {
      let dx = p.x - spak.x0, dy = p.y - spak.y0;
      const d = Math.hypot(dx, dy);
      if (d > SPAK_R) { spak.x0 += dx * (1 - SPAK_R / d); spak.y0 += dy * (1 - SPAK_R / d); dx = p.x - spak.x0; dy = p.y - spak.y0; }
      spak.x = p.x; spak.y = p.y;
      styr(dx / SPAK_R, dy / SPAK_R);
      G.dragSum = (G.dragSum || 0) + 1;
      if (G.dragSum > 40) guideHandelse('dra');
    } else if (typ === 'upp') { spak.aktiv = false; styr(0, 0); }
  },
});

// ---------- appen i bakgrunden ----------
document.addEventListener('visibilitychange', () => {
  ljud.tyst(document.hidden);
  if (document.hidden) { spara(true); if (G.var === 'dyk' && D.laget === 'spel' && !oppen()) { paus(true); visa('paus'); } }
});
startShop((k) => { if (k) kopt(k); });
startNotify((djup) => { if (G.var !== 'byn') return; if (djup === 'bod') visa('stuga', { k: 'bod' }); else if (djup === 'vanner') visa('vanner'); else visa('dagens'); });
const visaInfo = () => appinfo().then((i) => { G.info = `Rollbrook ${i.spel}` + (i.app ? ` · app ${i.app}` : '') + (i.vantar ? ` · ${T(['update ready', 'uppdatering klar'])}` : ''); }).catch(() => {});
vidAppinfo(visaInfo); visaInfo();
if (nySpelare) st8('ny_spelare');
if (borta >= 3 && S.dyk > 0) {
  const gava = borta >= 14 ? 1500 : borta >= 7 ? 800 : 400;
  S.glimmer += gava; S.glimmerTot += gava; spara(true); st8('valkommen_tillbaka');
  visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'gava', text: T(['Granny saved a gift for you: +{0} glimmer. Pim is so happy to see you!', 'Mormor har sparat en gåva åt dig: +{0} glimmer. Pim är så glad att se dig!'], tal(gava)) });
}

// ---------- bildrutan ----------
let forra = performance.now();
function ritaToast(nu) {
  const tt = G.toast;
  if (!tt) return;
  const a = (nu - tt.t) / 1000;
  if (a > 2.2) { G.toast = null; return; }
  const w = Math.min(V.W - 20, textW(tt.s) + 20), x = Math.round((V.W - w) / 2), y = V.top + 46 - Math.round(Math.max(0, 0.15 - a) * 60);
  panel(x, y, w, 20, 'mork');
  skriv(tt.s, V.W / 2, y + 6, { align: 'c', color: tt.f });
}
function bildruta(nu) {
  const dt = Math.min(0.1, (nu - forra) / 1000); forra = nu;
  const t = nu / 1000;
  if (G.var === 'dyk') {
    if (!oppen()) uppdatera(dt); else uppdatera(0);
    ritaDyk(t);
  } else ritaByn(t, oppna);
  ritaRuta(t);
  ritaGuide({ var: G.var, ruta: R.namn, data: R.data }, t);
  ritaToast(nu);
  zonerKlara();
  requestAnimationFrame(bildruta);
}
anpassa();
addEventListener('resize', anpassa);
requestAnimationFrame(bildruta);
