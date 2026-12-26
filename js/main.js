// Rollbrook – start, bildrutan och allt som binder ihop kvarnen, banorna, rutorna, ljudet och appen.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP } from './config.js';
import { T, tal, manadNamn } from './sprak.js';
import { g, V, PAL, rect, anpassa, panel, skriv, textW, zonerKlara, pekskarm, pek, zonAv, nyZon } from './skarm.js';
import * as RT from './ritning.js';
import { S, nySpelare, spara, markeraDag, speldagar, svitKlar, idag, ladaErbjudande, banbeloning, bramDags, ager, anvandLedtrad, harLedtrad, stjarnorFor, nastaBana, banaOppen, klar, antalKlara, vaningKlar, harSkal, gavaKlar, mastareTot, manadSkal, dagensSvit, ANTAL_BANOR } from './lager.js';
import { KOP, PER_VANING, TECKEN_TYP, NY_DEL, VANINGAR, SKAL, SKALORDNING, DAGSKAL } from './data.js';
import { MASTARE } from './mastare.js';
import { BANOR } from './banor.js';
import { SP, startaBana, kor, stoppa, uppdatera, angra, rensa, ledtrad, vaxlaFart, vidHandelse, dagNr, ritning, losningLigger, ladTyper, kvar as kvarILadan } from './spel.js';
import { ritaSpel, spelPek, vidSpelvy, layout, L, cellXY, studsade, DR, plaskade, koppTraff, rensaEffekter, snappade } from './spelvy.js';
import { ritaKvarn, tandVaning, tandPagar } from './kvarn.js';
import { R, visa, stang, oppen, ritaRuta, handlingar, rutaVaxer } from './rutor.js';
import * as ljud from './ljud.js';
import { ritaGuide, guideTryck, guideHandelse, guideBana, guideHandlingar, guideAktiv, startaOm, guideMal, guideSteg, guideSyns, slutfor } from './guide.js';
import { startShop, buy, restore, priceText, SKU, prisFor } from './shop.js';
import { startNotify, canAsk, askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { happyMoment } from './rate.js';
import { shareInvite, shareTrack } from './share.js';
import * as REPRIS from './repris.js';
import * as GC from './gamecenter.js';
import { vanner } from './vanner.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { C, BH, BW } from './fysik.js';

startaAppuppdatering();           // inom 15 s, annars rullar Capgo tillbaka
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }
if (!S.nick) { const a = ['Happy', 'Clever', 'Lucky', 'Tiny', 'Sunny', 'Mossy', 'Merry', 'Gentle', 'Quick', 'Cozy', 'Bright', 'Busy'], b = ['Beaver', 'Builder', 'Marble', 'Miller', 'Otter', 'Pebble', 'Brook', 'Wheel', 'Acorn', 'Clover']; S.nick = `${a[Math.floor(Math.random() * a.length)]} ${b[Math.floor(Math.random() * b.length)]} ${10 + Math.floor(Math.random() * 90)}`; spara(); }
// välkommen tillbaka (grundregel 15): en gåva efter 3, 7 eller 14 dagar borta
const borta = (() => { const sista = S.dagar[S.dagar.length - 1]; if (!sista || sista === idag()) return 0; return Math.round((new Date(idag() + 'T12:00') - new Date(sista + 'T12:00')) / 864e5); })();
markeraDag();
if (!S.sett.ab) { S.sett.ab = true; st8('ab_' + S.ab); spara(); }

const G = { var: 'kvarn', toast: null, vanLista: [], topp: null, fler: [], info: '' };
window.__G = G; window.__S = S; window.__SP = SP; window.__R = R;   // proven läser läget
const openUrl = (u) => { try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) B.open({ url: u }); else window.open(u, '_blank'); } catch { window.open(u, '_blank'); } };
function toast(s, f = PAL.vit) { G.toast = { s, f, t: performance.now() }; }

// ---------- skärmarna ----------
function tillKvarn() {
  if (G.var !== 'kvarn') G.overgang = performance.now();
  stoppa(); G.var = 'kvarn'; ljud.musik('kvarn');
  // en nyss klar våning tänds först; erbjudandet kommer nästa gång kvarnen öppnas
  if (S.tand != null) { tandVaning(S.tand); S.tand = null; ljud.spela('win'); spara(); return; }
  erbjudanden();
  spara();
}
function spela(nr) {
  if (!banaOppen(nr) || !BANOR[nr]) { visa('banval', { v: Math.floor(nr / PER_VANING) }); return; }
  startaBana(nr);
  if (G.var !== 'spel') G.overgang = performance.now();
  G.var = 'spel';
  ljud.musik(['bygga', 'loftet', 'stenen'][Math.floor(nr / PER_VANING) % 3]);
  // en ny sorts del: en ruta som visar den första gången
  for (const [typ, fran] of Object.entries(NY_DEL)) if (nr === fran && !S.sett['ny_' + typ]) {
    S.sett['ny_' + typ] = true; spara();
    const visas = typ === 'sluss' ? 'SR' : typ === 'tunnel' ? null : typ === 'deltunnel' ? 'tunnel' : typ;
    if (visas) visa('nydel', { typ: Object.keys(BANOR[nr].lada).find((k) => k === visas || (visas === 'SR' && k[0] === 'S')) || visas });
    else visa('info', { titel: T(['Tunnels', 'Tunnlar']), text: T(['A marble that rolls into a tunnel pops out of the tunnel with the same colour flag further down.', 'En kula som rullar in i en tunnel kommer ut ur tunneln med samma färgflagga längre ner.']) });
  }
  // erbjudandena också här: «Nästa bana» går förbi kvarnen, så den som spelar i ett svep såg dem aldrig (rapporten p1)
  erbjudanden();
}
// verkstadens delning (rapporten s2): bara en bana som just körts med alla kulor rätt går att dela
// ---------- repris att dela (rapporten s3) ----------
// Banan körs igen i dubbel fart och tavlan spelas in; vinstrutan kommer tillbaka när delningen är klar.
function repris() {
  if (!REPRIS.kanDela() || SP.laget === 'kor') return;
  stang(); stoppa();
  layout();
  const top = Math.max(0, V.top), rekt = { x: L.bx - 6, y: top, w: BW + 12, h: L.by + BH + 6 - top };
  G.repris = true;
  kor({ repris: true });
  SP.fart = 2;
  REPRIS.borja(rekt);
  st8('repris_start');
}
function reprisKlar(ok) {
  G.repris = false;
  if (!ok) { REPRIS.avbryt(); return; }
  // en bildruta till med kulorna i kopparna, sedan kodas GIF:en (texten «Gör reprisen …» ritas först efter sista bilden)
  setTimeout(() => {
    REPRIS.REC.senast = -1; REPRIS.REC.aktiv = true; REPRIS.fanga(1e9);
    toast(T(['Making your replay…', 'Gör reprisen …']), PAL.gul0);
    setTimeout(async () => {
      let gif = null;
      try { gif = REPRIS.klar(); } catch { gif = null; }
      if (!gif) { toast(T(['The replay could not be made.', 'Reprisen gick inte att göra.']), PAL.rod0); visa('vinst', G.vinstData); return; }
      const nr = SP.dagens ? null : SP.nr + 1;
      const text = nr ? T(['I solved level {0} in Rollbrook with three stars. Can you?', 'Jag klarade bana {0} i Rollbrook med tre stjärnor. Klarar du det?'], nr) : T(['I solved today\'s Rollbrook level with three stars. Can you?', 'Jag klarade dagens bana i Rollbrook med tre stjärnor. Klarar du det?']);
      const r = await REPRIS.dela(gif, text, `https://apps.apple.com/app/id${APP_STORE_ID}`);
      st8(r === 'delad' ? 'repris_delad' : r === 'avbruten' ? 'repris_avbruten' : 'repris_fel');
      if (r === 'nej') toast(T(['Sharing is not available here.', 'Delning finns inte här.']), PAL.rod0);
      visa('vinst', G.vinstData);
    }, 60);
  }, 80);
}
async function delaBana() {
  if (!SP.verkstad || SP.bana.kompis) return;
  if (!SP.delar.length || G.okRitning !== ritning()) { toast(T(['First run the track so every marble lands in its own cup.', 'Kör banan först, så att alla kulor hamnar i sin kopp.'])); return; }
  const r = await vanner.delaBana(SP.delar);
  if (!r.ok) { toast(T(['No connection right now.', 'Inget nät just nu.']), PAL.rod0); return; }
  st8('verkstad_delad');
  toast(T(['Your track code is {0}.', 'Din bankod är {0}.'], r.kod.replace(/(\d{3})(\d{3})/, '$1 $2')), PAL.gul0);
  shareTrack(r.kod);
}
async function hamtaBana(kod) {
  const r = await vanner.hamtaBana(kod);
  if (!r.ok) { toast(r.fel === 'kod' ? T(['No track has that code.', 'Ingen bana har den koden.']) : T(['No connection right now.', 'Inget nät just nu.']), PAL.rod0); return; }
  st8('kompisbana_start'); stang(); verkstad(r);
}
// Verkstaden (rapporten s2): fyra trattar, fyra koppar och alla delar spelaren har låst upp, utan mål
function verkstadBana(kompis = null) {
  const karta = ['1.2..3.4', ...Array(10).fill('........'), 'Y.G..B.R'], kulor = ['RR', 'BB', 'GG', 'YY'];
  // en kompis bana: tom tavla, lådan har kompisens delar och målet är lika många delar
  if (kompis) {
    const lada = {};
    for (const d of kompis.delar) { const t = TECKEN_TYP[d.t]; if (t) lada[t] = (lada[t] || 0) + 1; }
    return { karta, kulor, lada, par: kompis.delar.length, losning: kompis.delar.map((d) => [d.t, d.k, d.r]), kompis: kompis.kod };
  }
  const k = antalKlara(), lada = { ramp: 8, tratt: 3 };
  if (k >= NY_DEL.studs) lada.studs = 3;
  if (k >= NY_DEL.vaxel) lada.vaxel = 2;
  if (k >= NY_DEL.magnet) lada.magnet = 2;
  if (k >= NY_DEL.hiss) lada.hiss = 2;
  if (k >= NY_DEL.deltunnel) lada.tunnel = 2;
  if (k >= NY_DEL.kugg) lada.kugg = 2;
  return { karta, kulor, lada, par: 99, losning: [] };
}
function verkstad(kompis = null) {
  startaBana(0, { verkstad: verkstadBana(kompis) });
  if (G.var !== 'spel') G.overgang = performance.now();
  G.var = 'spel';
  ljud.musik('bygga');
  st8('verkstad_start');
}
function dagens() {
  startaBana(0, { dagens: true });
  if (G.var !== 'spel') G.overgang = performance.now();
  G.var = 'spel';
  ljud.musik('bygga');
  st8('dagens_start');
}

// ---------- händelser från banan ----------
vidHandelse((typ, d) => {
  switch (typ) {
    case 'start': st8(d.dagens ? 'dagens_oppnad' : 'bana_' + (d.nr + 1)); if (!d.dagens && d.nr === 0 && !S.sett.forstaBana) { S.sett.forstaBana = true; st8('forsta_bana'); } break;
    case 'lagd': ljud.spela('place'); if (d.k != null) snappade(d.k, d.r); guideHandelse('lagd'); break;
    case 'roterad': ljud.spela('flip'); S.sett.vandn = (S.sett.vandn || 0) + 1; guideHandelse('roterad'); break;
    case 'borttagen': ljud.spela('remove'); break;
    case 'angrad': case 'rensad': ljud.spela('close'); break;
    case 'ledtrad': ljud.spela('hint'); break;
    case 'kor': ljud.spela('go'); rensaEffekter(); guideHandelse('kor'); break;
    case 'stopp': if (G.repris) { G.repris = false; REPRIS.avbryt(); } break;
    case 'slapp': ljud.spela('drop'); break;
    case 'klick': ljud.spela('roll', { vol: Math.min(1, (d.a || 1) / 4) }); break;
    case 'klink': ljud.spela('clink', { vol: Math.min(1, (d.a || 1) / 4) }); break;
    case 'studs': { ljud.spela('boing'); const k = SP.V?.kulor[d.k]?.b.position; if (k) studsade(Math.floor(k.x / C), Math.floor(k.y / C)); break; }
    case 'vaxel': ljud.spela('switch'); break;
    case 'magnet': ljud.spela('zap'); break;
    case 'tunnel': ljud.spela('whoosh'); break;
    case 'plask': { ljud.spela('splash'); const k = SP.V?.kulor[d.k]?.b.position; if (k) plaskade(k.x); break; }
    case 'kopp': ljud.spela(d.a ? 'cup' : 'wrong'); koppTraff(d.b, d.a, d.k); break;
    case 'hiss': ljud.spela('whoosh'); break;
    case 'kugg': if (SP.laget === 'kor') ljud.spela('switch'); break;
    case 'vinst': if (G.repris) { reprisKlar(true); break; } vinst(d); break;
    case 'miss': {
      if (G.repris) { reprisKlar(false); break; }
      ljud.spela('miss'); st8('miss');
      if (SP.dagens || SP.verkstad || klar(SP.nr)) break;
      const nr = SP.nr; S.missar = S.missar || {}; S.missar[nr] = (S.missar[nr] || 0) + 1; spara();
      // hjälp först, sedan lådan (rapporten m4/p2): tredje missen på en bana ger en gratis ledtråd från Bram, och sedan var femte miss
      S.bramHjalp = S.bramHjalp || {};
      if (bramDags(nr) && !(guideSteg() === 'ledtrad' && guideSyns())) { S.bramHjalp[nr] = (S.bramHjalp[nr] || 0) + 1; spara(); st8('bram_hjalp_visad'); setTimeout(() => visa('bramhjalp'), 900); break; }
      if ((S.korningar[nr] || 0) >= 5) { const kvar = ladaErbjudande(true); if (kvar && !S.erbj.ladaSedd && erbjOk()) { S.erbj.ladaSedd = true; st8('erbjudande_visat'); st8('erbj_lada_fast'); setTimeout(() => visa('erbjudande', { k: 'lada' }), 900); } }
      break;
    }
    default: break;
  }
});
function vinst(res) {
  // verkstaden har inget mål: bara glädjen (och ingen svit, inga stjärnor)
  if (SP.verkstad) {
    ljud.spela('win');
    if (SP.bana.kompis) { st8('kompisbana_klar'); toast(T(['You solved track {0}!', 'Du klarade bana {0}!'], SP.bana.kompis.replace(/(\d{3})(\d{3})/, '$1 $2')), PAL.gul0); return; }
    G.okRitning = ritning(); st8('verkstad_klar');
    toast(T(['Every marble in its cup! The green button sends the track to a friend.', 'Alla kulor i sin kopp! Den gröna knappen skickar banan till en kompis.']), PAL.gul0);
    return;
  }
  const par = SP.bana.par, n = stjarnorFor(res.delar, par);
  ljud.spela('win');
  const sv = svitKlar();
  if (sv.ny) {
    // den som spelat länge före uppdateringen kan få flera på en gång: då visas den sista
    const nya = DAGSKAL.filter(([m, skal]) => sv.n >= m && !S.skal[skal]);
    for (const [, skal] of nya) S.skal[skal] = 1;
    if (nya.length) { const [m, skal] = nya[nya.length - 1]; setTimeout(() => visa('beloning', { titel: T(['New marble!', 'Ny kula!']), bild: RT.kula('B', skal), text: T(['{0} days played! A new marble pattern for your collection.', '{0} speldagar! Ett nytt kulmönster till samlingen.'], m) }), 50); }
  }
  if (SP.dagens) {
    const forsta = !(S.dagens.datum === idag() && S.dagens.gjord);
    const basta = forsta || res.delar < S.dagens.delar;
    if (basta) {
      S.dagens = { ...S.dagens, datum: idag(), gjord: true, delar: res.delar };
      const poang = Math.max(100, 1000 - res.delar * 80);
      vanner.rapportera({ dag: idag(), stjarnor: n, tips: poang, ledtradar: res.delar, streak: S.svit.n, rang: antalKlara() }).catch?.(() => {});
      GC.kolla({ dagensPoang: n * 10000 + poang }).catch(() => {});
    }
    if (!S.skal.bubbla) { S.skal.bubbla = 1; setTimeout(() => visa('beloning', { titel: T(['Rare marble!', 'Sällsynt kula!']), bild: RT.kula('R', 'bubbla'), text: T(['The Bubbly marble is yours. It only comes from the daily level.', 'Den Bubbliga kulan är din. Den finns bara i dagens bana.']) }), 50); }
    // månadens kula och 30 dagliga banor (rapporten s6)
    if (forsta) {
      const ds = dagensSvit(), mk = manadSkal();
      st8('dagens_svit_' + Math.min(ds, 30));
      if (!S.skal[mk]) { S.skal[mk] = 1; st8('manad_kula'); setTimeout(() => visa('beloning', { titel: T(['Marble of the month!', 'Månadens kula!']), bild: RT.kula('B', mk), text: T(['The {0} marble is yours. It only comes from the daily level this month.', '{0}kulan är din. Den finns bara i dagens bana den här månaden.'], manadNamn(+mk.slice(3), true)) }), 60); }
      if (ds >= 30 && !S.skal.komet) { S.skal.komet = 1; st8('komet'); setTimeout(() => visa('beloning', { titel: T(['Rare marble!', 'Sällsynt kula!']), bild: RT.kula('Y', 'komet'), text: T(['30 daily levels! The Comet marble is yours.', '30 dagliga banor! Kometkulan är din.']) }), 70); }
    }
    spara(true);
    st8('dagens_klar');
    visa('vinst', G.vinstData = { res, stjarnor: n, par, dagens: true, rekord: !forsta && basta });
    return;
  }
  const nr = SP.nr, forra = S.stjarnor[nr] || 0, forstaGang = !forra;
  // mästarstjärnan: en del färre än målet, på banor där det går (rapporten s4)
  const kanMastare = !!MASTARE[nr], nyMastare = kanMastare && res.delar < par && !S.mastare[nr];
  if (nyMastare) {
    S.mastare[nr] = 1; st8('mastare'); st8('mastare_' + mastareTot());
    const skal = SKALORDNING.find((s) => SKAL[s].mastare === mastareTot());
    if (skal && !S.skal[skal]) { S.skal[skal] = 1; setTimeout(() => visa('beloning', { titel: T(['New marble!', 'Ny kula!']), bild: RT.kula('Y', skal), text: T(['{0} master stars! A new marble pattern for your collection.', '{0} mästarstjärnor! Ett nytt kulmönster till samlingen.'], mastareTot()) }), 40); }
  }
  const rekord = !forstaGang && (S.minst[nr] == null || res.delar < S.minst[nr]);
  S.stjarnor[nr] = Math.max(forra, n);
  S.minst[nr] = Math.min(S.minst[nr] ?? 99, res.delar);
  S.klaraTot++;
  spara(true);
  // hur svår banan var: körningar och ledtrådar när den klarades första gången (rapporten p3)
  if (forstaGang) { st8('korningar_' + Math.min(S.korningar[nr] || 0, 10)); st8('ledtradar_' + Math.min(SP.delar.filter((x) => x.hjalp).length, 5)); }
  if (forstaGang) { st8('klar_' + (nr + 1)); if (nr === 0) st8('forsta_vinst'); if ([2, 4, 9, 14].includes(nr)) st8('steg_bana' + (nr + 1)); }
  if (n === 3 && forra < 3) st8('tre_stjarnor');
  guideHandelse('vinst');
  // var femte klarad bana: ledtrådar. På en våningens sista bana står de i våningens ruta.
  const bel = forstaGang ? banbeloning() : null;
  // våningen klar: belöning
  const v = Math.floor(nr / PER_VANING);
  if (forstaGang && vaningKlar(v)) {
    st8('vaning_' + (v + 1)); window.balans8?.niva(v + 1);
    S.tand = v;   // nästa gång kvarnen visas tänds våningen (rapporten a5)
    const skal = v === 0 ? 'rand' : v === 1 ? 'kvarn' : null;
    if (skal && !S.skal[skal]) S.skal[skal] = 1;
    spara(true);
    setTimeout(() => visa('beloning', { titel: T(['Floor complete!', 'Våningen klar!']), bild: skal ? RT.kula('Y', skal) : RT.ikon('trofe'), text: T(['{0} is running again! The water wheel turns faster.', '{0} går igen! Vattenhjulet snurrar fortare.'], T(VANINGAR[v].namn)) + (skal ? ' ' + T(['New marble pattern for your collection.', 'Nytt kulmönster till samlingen.']) : '') + (bel ? ' ' + T(['+{0} hints!', '+{0} ledtrådar!'], bel.led) : '') }), 60);
  } else if (bel) setTimeout(() => visaBanbeloning(bel), 60);
  if (forstaGang && (nr >= 4 || n === 3)) happyMoment(n === 3 ? 'tre' : 'bana', speldagar());
  const nasta = nr + 1 < ANTAL_BANOR && banaOppen(nr + 1) ? nr + 1 : null;
  GC.kolla().catch(() => {});
  visa('vinst', G.vinstData = { res, stjarnor: n, par, nr, nasta, rekord, mastare: kanMastare ? (nyMastare ? 'ny' : S.mastare[nr] ? 'har' : 'kan') : null });
  // notisfrågan efter första framgången
  if (canAsk() && antalKlara() >= 1 && !S.sett.notisFragad) { S.sett.notisFragad = true; spara(); visa('notis'); }
}
// belöningen för var femte klarad bana (lager.js banbeloning)
function visaBanbeloning(b) {
  const led = b.led === 1 ? T(['+1 hint!', '+1 ledtråd!']) : T(['+{0} hints!', '+{0} ledtrådar!'], b.led);
  st8('banbeloning');
  visa('beloning', { titel: T(['{0} levels solved!', '{0} banor klara!'], b.banor), ikon: 'ledtrad', text: led });
}
// Högst ett erbjudande per spelpass, alla sorter ihop. Ett nytt pass börjar när appen startas eller har legat i bakgrunden i en halvtimme.
let erbjVisat = false, gomd = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) gomd = Date.now(); else if (gomd && Date.now() - gomd > 30 * 60e3) erbjVisat = false; });
function erbjOk() { if (erbjVisat) return false; erbjVisat = true; return true; }
// erbjudandena dyker upp en gång vid rätt tillfälle; sedan finns de kvar i butiken
function erbjudanden() {
  if (guideAktiv() || erbjVisat) return;
  const kvar = ladaErbjudande();
  if (kvar && !S.erbj.ladaSedd && erbjOk()) { S.erbj.ladaSedd = true; st8('erbjudande_visat'); st8('erbj_lada'); visa('erbjudande', { k: 'lada' }); return; }
  // Kvarnnyckeln: när första våningen är halvvägs
  if (antalKlara() >= 8 && !vaningKlar(0) && !S.erbj.nyckel && !ager('nyckel') && !ager('hela') && erbjOk()) { S.erbj.nyckel = true; st8('erbjudande_visat'); st8('erbj_nyckel'); visa('erbjudande', { k: 'nyckel' }); return; }
  // Hela kvarnen: när första våningen är klar
  if (vaningKlar(0) && S.tand == null && !tandPagar() && !S.erbj.hela && !ager('hela') && erbjOk()) { S.erbj.hela = true; st8('erbjudande_visat'); st8('erbj_hela'); visa('erbjudande', { k: 'hela' }); }
}

// ---------- spelvyns knappar ----------
vidSpelvy((typ, d) => {
  if (oppen()) return;
  switch (typ) {
    case 'meny': visa('paus'); break;
    case 'delaBana': delaBana(); break;
    case 'bankod': visa('kod', { s: '', bana: true }); break;
    case 'mal': if (!SP.verkstad) visa('mal', { par: SP.bana.par, mastare: !SP.dagens && !!MASTARE[SP.nr] }); break;
    case 'info': visa('delinfo', { typ: d.typ }); break;
    case 'angra': angra(); break;
    case 'rensa': rensa(); break;
    case 'ledtrad': {
      if (!harLedtrad()) { erbjVisat = true; window.balans8?.valutaSlut(); st8('ledtrad_slut'); visa('erbjudande', { k: 'pase', slut: true }); break; }
      const r = ledtrad();
      if (r === 'klar') toast(T(['Your parts already match the solution. Tap RUN!', 'Dina delar stämmer redan med lösningen. Tryck på KÖR!']), PAL.gul0);
      // guidens ledtråd på bana 3 är gratis (rapporten m1)
      else if (r) { const gratis = guideSteg() === 'ledtrad' && guideSyns(); if (!gratis) anvandLedtrad(); st8(gratis ? 'ledtrad_guide' : 'ledtrad'); guideTryck('ledtrad'); }
      break;
    }
    case 'kor': kor(); break;
    case 'stopp': stoppa(); break;
    case 'fart': vaxlaFart(); break;
    case 'lagd': case 'roterad': case 'borttagen': break;
    default: break;
  }
});
window.__visa = visa; window.__stang = stang; window.__spela = spela; window.__dagens = dagens; window.__kvarn = tillKvarn; window.__V = V; window.__zon = zonAv;

// ---------- köpen ----------
// köptratten med standardnamnen (stats-server/README.md): kop_start → kop | kop_avbrutet | kop_fel | kop_vantar.
// Platsen kommer från senaste stats8.butik() (butiken eller erbjudandet).
const S8 = (f, ...a) => { try { window.stats8?.[f]?.(...a); } catch { /* ingen statistik */ } };
async function kop(k) {
  if (ager(k)) return;
  S8('kopStart', SKU(k));
  const r = await buy(k);
  if (r === 'ok') { const p = prisFor(k); S8('kop', SKU(k), p.pris, p.valuta); st8('kop_speldag_' + Math.min(speldagar(), 30)); kopt(k); }
  else if (r === 'web') visa('info', { titel: T(['In the app', 'I appen']), text: T(['Purchases are made in the iPhone and iPad app.', 'Köpen görs i appen på iPhone och iPad.']) });
  else if (r === 'pending') { S8('kopVantar', SKU(k)); toast(T(['Waiting for approval…', 'Väntar på godkännande …'])); }
  else if (r === 'cancel') S8('kopAvbrutet', SKU(k), undefined, 'avbrot');
  else if (r === 'error') { S8('kopFel', SKU(k), undefined, 'storekit'); toast(T(['The purchase did not go through.', 'Köpet gick inte igenom.']), PAL.rod0); }
}
function kopt(k) {
  ljud.spela('buy');
  if (R.namn === 'erbjudande' || R.namn === 'butik') stang();
  visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: 'gava', text: T(['{0} is yours. Happy building!', '{0} är din. Lycka till med bygget!'], T(KOP[k].namn)) });
}

// ---------- rutornas handlingar ----------
handlingar({
  ljud: (n) => ljud.spela(n),
  visad: (namn, d) => {
    st8('ruta_' + namn);
    if (namn === 'butik') S8('butik', d?.plats || (G.var === 'spel' ? 'spel' : 'kvarn'));
    if (namn === 'erbjudande') S8('butik', 'erbj_' + (d?.k || ''));
    if (namn === 'vanner') vanner.lista(idag()).then((l) => { G.vanLista = (l?.vanner || []); }).catch(() => {});
    if (namn === 'topp') { G.topp = null; vanner.topp(idag()).then((t) => { G.topp = t || { topp: [], cachad: true }; }).catch(() => { G.topp = { topp: [], cachad: true }; }); }
    if (namn === 'fler') hamtaFler();
  },
  // ett erbjudande som stängs utan köp (G1: hur många säger nej)
  stangd: (namn, d) => { if (namn === 'erbjudande' && d?.k && !ager(d.k)) st8('erbj_nej_' + d.k); },
  // «Nästa bana» efter bana 5 går en gång via kvarnen, där guiden pekar på gåvan (rapporten m3)
  spela: (nr) => { if (guideSteg() === 'gava' && antalKlara() >= 5) { if (gavaKlar()) tillKvarn(); else { slutfor(); spela(nr); } } else spela(nr); },
  dagens, kvarn: tillKvarn,
  // Brams gratis ledtråd efter tredje missen: tillbaka till bygget och en del läggs rätt, utan att en ledtråd dras
  bramHjalp: () => {
    stoppa();
    const r = ledtrad();
    if (r === 'klar') toast(T(['Your parts already match the solution. Tap RUN!', 'Dina delar stämmer redan med lösningen. Tryck på KÖR!']), PAL.gul0);
    else if (r) { st8('bram_hjalp'); toast(T(['Bram put one part in place.', 'Bram lade en del på plats.']), PAL.gul0); }
  },
  igen: () => { stoppa(); },
  gava: (res) => {
    ljud.spela('gift'); st8('gava'); stang();
    const txt = T(['+{0} hints! Come back tomorrow for the next card.', '+{0} ledtrådar! Kom tillbaka i morgon för nästa kort.'], res.led);
    visa('beloning', res.skal ? { titel: T(['Daily gift', 'Dagens gåva']), bild: RT.kula('B', res.skal), text: T(['A new marble pattern!', 'Ett nytt kulmönster!']) + ' ' + txt } : { titel: T(['Daily gift', 'Dagens gåva']), ikon: 'ledtrad', text: txt });
  },
  pris: (k) => priceText(k), kop, aterstall: async () => { S8('aterstall'); const n = await restore(false); if (n === 'web') toast(T(['Purchases are made in the app.', 'Köpen görs i appen.'])); else if (n === 'error') toast(T(['Could not reach the App Store.', 'Kunde inte nå App Store.']), PAL.rod0); else toast(n ? T(['Purchases restored!', 'Köpen återställda!']) : T(['No purchases to restore.', 'Inga köp att återställa.'])); },
  nollstall: async () => { const r = await vanner.nollstall(); toast(r.ok ? T(['Friend code erased. You got a new one.', 'Kompiskoden är raderad. Du har fått en ny.']) : T(['No connection right now.', 'Inget nät just nu.'])); st8('kod_nollstalld'); },
  minKod: () => vanner.kod(), bjudIn: () => { const k = vanner.kod(); if (k) { st8('bjud_in'); shareInvite(k); } else toast(T(['No connection right now.', 'Inget nät just nu.'])); },
  vanLista: () => G.vanLista,
  delaBana, hamtaBana, repris, kanRepris: () => REPRIS.kanDela(),
  gcFinns: () => GC.gcFinns(), gcVisa: async (l) => { st8('gc_visa'); if (!(await GC.visa(l))) toast(T(['Game Center is not signed in.', 'Game Center är inte inloggat.']), PAL.rod0); },
  laggTill: async (kod) => { const r = await vanner.laggTill(kod); if (r?.ok) { G.vanLista = r.vanner || G.vanLista; toast(T(['Friend added!', 'Kompis tillagd!']), PAL.gul0); st8('van_tillagd'); } else toast({ kod: T(['No one has that code.', 'Ingen har den koden.']), egen: T(['That is your own code.', 'Det är din egen kod.']), full: T(['Your friend list is full.', 'Kompislistan är full.']) }[r?.fel] || T(['No connection right now.', 'Inget nät just nu.']), PAL.rod0); },
  topp: () => G.topp,
  vaxlaMusik: () => { ljud.vaxlaMusik(); }, vaxlaLjud: () => ljud.vaxlaLjud(),
  notisPa: () => notisOn(), vaxlaNotis: () => setNotis(!notisOn()),
  guide: () => { startaOm(); st8('guide_omstart'); spela(0); },
  betyg: () => { st8('betyg_lank'); openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (k) => openUrl(WEB + (k === 'privacy' ? 'privacy.html' : 'support.html')),
  versionsrad: () => G.info || `Rollbrook ${VERSION}`,
  flerLista: () => G.fler, oppnaApp: (a) => { st8('fler_spel_tryck'); openUrl(a.url); },
  notisJa: () => { askOnce(); }, notisNej: () => declineAsk(),
});
guideHandlingar({ st8, klar: () => { toast(T(['You are ready, builder!', 'Nu är du redo, banbyggare!']), PAL.gul0); } });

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
  G.fler = lista.filter((a) => String(a.id) !== APP_STORE_ID).map((a) => { const b = new Image(); b.src = a.ikon || `img/more/${a.id}.jpg`; return { ...a, url: flerUrl(a.id), bild: b }; });
}

// ---------- kvarnen öppnar rutor ----------
function oppna(namn, data = {}) {
  if (namn === 'spela') return spela(data.nr);
  if (namn === 'verkstad') return verkstad();
  visa(namn, data);
}

pekskarm({
  tryck: (id) => guideTryck(id),
  ljud: (n) => { ljud.vacka(); ljud.spela(n); },
  sparning: (typ, p) => {
    ljud.vacka();
    if (G.var !== 'spel' || oppen()) return;
    if (typ === 'ner' && pek.zon && pek.zon.id !== 'guide_block' && !pek.zon.id.startsWith('lada_')) return;
    spelPek(typ, p);
  },
});

// ---------- appen i bakgrunden ----------
document.addEventListener('visibilitychange', () => { ljud.tyst(document.hidden); if (document.hidden) spara(true); });
startShop((k) => { if (k) kopt(k); });
const oppnaDjup = (djup) => { if (oppen()) return; if (djup === 'vanner') visa('vanner'); else if (djup === 'dagens') visa('dagens'); };
startNotify(oppnaDjup);
// Djuplänkar (rapporten p6, App Store-händelsen «Vårfloden i kvarnen»): rollbrook://dagens öppnar dagens bana och
// rollbrook://vanner vännerna. Schemat finns i bygget (ios-linux/mall/Info.plist) och @capacitor/app ger länken.
{
  const App = (() => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.App || null : null; } catch { return null; } })();
  const djupUr = (url) => { const m = /^rollbrook:\/\/([a-z]+)/i.exec(url || ''); return m ? m[1].toLowerCase() : null; };
  const lank = (url) => { const d = djupUr(url); if (d) { st8('djuplank_' + d); oppnaDjup(d); } };
  if (App?.addListener) App.addListener('appUrlOpen', (e) => lank(e?.url));
  App?.getLaunchUrl?.().then((r) => lank(r?.url)).catch(() => {});
}
const visaInfo = () => appinfo().then((i) => { G.info = `Rollbrook ${i.spel}` + (i.app ? ` · app ${i.app}` : '') + (i.vantar ? ` · ${T(['update ready', 'uppdatering klar'])}` : ''); }).catch(() => {});
vidAppinfo(visaInfo); visaInfo();
if (nySpelare) st8('ny_spelare');
if (borta >= 3 && antalKlara() > 0) {
  const gava = borta >= 14 ? 5 : borta >= 7 ? 3 : 2;
  S.ledtradar += gava; spara(true); st8('valkommen_tillbaka');
  visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'ledtrad', text: T(['Bram saved a gift for you: +{0} hints. The water wheel missed you!', 'Bram har sparat en gåva åt dig: +{0} ledtrådar. Vattenhjulet har saknat dig!'], gava) });
}
// den som redan har klarat banor får belöningarna för dem i efterhand (en gång, vid första starten med våning 7–9)
{ const b = banbeloning(); if (b) visaBanbeloning(b); }
// första starten går rakt in i första banan (grundregel 2), annars till kvarnen
if (!klar(0) && !S.guide.klar) spela(0); else ljud.musik('kvarn');

// ---------- bildrutan ----------
let forra = performance.now();
function ritaToast(nu) {
  const tt = G.toast;
  if (!tt) return;
  const a = (nu - tt.t) / 1000;
  if (a > 2.4) { G.toast = null; return; }
  const w = Math.min(V.W - 20, textW(tt.s) + 20), x = Math.round((V.W - w) / 2), y = V.top + 48 - Math.round(Math.max(0, 0.15 - a) * 60);
  panel(x, y, w, 20, 'mork');
  skriv(tt.s, V.W / 2, y + 6, { align: 'c', color: tt.f });
}
function bildruta(nu) {
  const dt = Math.min(0.1, (nu - forra) / 1000); forra = nu; if (!document.hidden) window.balans8?.tick(dt);
  const t = nu / 1000;
  if (G.var === 'spel') {
    if (!oppen()) uppdatera(dt);
    ritaSpel(t);
    if (G.repris && SP.V) REPRIS.fanga(SP.V.steg);
    // guidens dra-steg: från rännan i lådan till lösningens första ruta
    guideMal.y = L.ly + 33; guideMal.golv = L.ky; guideMal.tak = L.by + BH - 30;   // mellan lådan och knapparna, annars ovanför kopparna (nedersta raden på tavlan)
    if (SP.nr === 0 && !SP.dagens && !SP.verkstad && SP.laget === 'bygg') guideBana({ tom: !SP.delar.length, ratt: losningLigger(), slut: ladTyper().every((typ) => kvarILadan(typ) <= 0) });
    if (guideSteg() === 'dra') {
      const slot = nyZon('lada_ramp'), l = SP.bana.losning?.[0];
      guideMal.fran = slot || null;
      guideMal.till = l ? { ...cellXY(l[1], l[2]), w: C, h: C } : null;
    }
  } else ritaKvarn(t, oppna);
  ritaRuta(t);
  if (!rutaVaxer()) ritaGuide({ var: G.var, ruta: R.namn, data: R.data, laget: SP.laget, nr: SP.dagens || SP.verkstad ? -1 : SP.nr, klara: antalKlara() }, t);
  // övergången mellan kvarnen och banan: 6 bilder från mörkt till ljust (rapporten a7)
  if (G.overgang) {
    const f = Math.floor((performance.now() - G.overgang) / 45);
    if (f >= 6) G.overgang = 0;
    else { g.globalAlpha = (6 - f) / 7; rect(0, 0, V.W, V.H, PAL.natt); g.globalAlpha = 1; }
  }
  ritaToast(nu);
  zonerKlara();
  requestAnimationFrame(bildruta);
}
anpassa();
addEventListener('resize', anpassa);
requestAnimationFrame(bildruta);
