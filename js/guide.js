// Rollbrook – Brams guide (grundregel 1c). Spelaren gör själv för att komma vidare: ett steg som pekar på en knapp
// släpper först när just den knappen trycks, allt annat är nedtonat och knappen blinkar. Bara rena förklaringar har
// «OK». «Hoppa över» finns i varje steg, och Inställningar → Så spelar man startar guiden igen.
import { g, V, PAL, rect, panel, stycke, knapp, nyaZonerMed, baraZon, wrap, LINE, textW } from './skarm.js';
import { S, spara } from './lager.js';
import { T } from './sprak.js';
import { bram } from './ritning.js';

// Stegen i ordning. var = skärmen eller rutan där steget visas. vanta = id-prefix på ytan spelaren ska trycka.
// lage: 'dra' (från lådan till rutan som lyser) · 'fri' (spelaren gör vad den vill, bubblan bara påminner) · 'ok'
const STEG = [
  { id: 'dra', var: 'spel', lage: 'dra', bram: 'peka', text: ['Hi, I\'m Bram! The marbles must reach the cup with their colour. Drag a chute from the box to the glowing square.', 'Hej, jag är Bram! Kulorna ska ner i koppen med samma färg. Dra en ränna från lådan till rutan som lyser.'] },
  { id: 'kor', var: 'spel', vanta: 'kor', bram: 'peka', text: ['Now tap RUN and watch the marbles roll.', 'Tryck nu på KÖR och se kulorna rulla.'] },
  { id: 'titta', var: 'spel', lage: 'fri', bram: 'tanka', text: ['Drag a part to move it, or tap it to flip it. Then tap {0}.', 'Dra en del för att flytta den, eller tryck på den för att vända den. Tryck sedan på {0}.'], arg: () => [T(['RUN', 'KÖR'])] },
  { id: 'nasta', var: 'vinst', vanta: 'vinst_nasta', bram: 'glad', text: ['The water wheel turns again! Fewer parts give more stars. Tap Next level.', 'Vattenhjulet snurrar igen! Färre delar ger fler stjärnor. Tryck på Nästa bana.'] },
  // Bana 2 löser spelaren själv. Bana 3 är första riktiga problemet: en ränna måste vändas (rapporten m1, m2).
  // fran = lägsta bananummer (0-baserat) där steget visas; steget väntar tills spelaren kommer dit.
  { id: 'vand', var: 'spel', fran: 2, lage: 'fri', bram: 'tanka', text: ['One chute has to lean the other way. Tap the chute on the board to flip it.', 'En ränna måste luta åt andra hållet. Tryck på rännan på tavlan för att vända den.'] },
  { id: 'ledtrad', var: 'spel', fran: 2, vanta: 'ledtrad', lage: 'ok', bram: 'sta', text: ['Stuck? The bulb is a hint: it puts one part in the right place. This one is free! New hints come every day from the gift in the mill.', 'Kör du fast? Lampan är en ledtråd: den lägger en del på rätt plats. Den här är gratis! Nya ledtrådar kommer varje dag med gåvan i kvarnen.'] },
  // efter bana 5 går «Nästa bana» en gång via kvarnen, där Bram pekar på gåvan (rapporten m3)
  { id: 'gava', var: 'kvarn', klara: 5, vanta: 'flik_gava', bram: 'glad', text: ['Your first gift is waiting! Tap Gift.', 'Din första gåva väntar! Tryck på Gåva.'] },
];
// efter en miss finns bara knappen «Justera banan» (spelvy.js): fria steg pekar på den tills den är tryckt
const MISS = { bram: 'tanka', text: ['A marble missed. Tap {0}.', 'En kula missade. Tryck på {0}.'], arg: () => [T(['Adjust the track', 'Justera banan'])] };
const texten = (s) => T(s.text, ...(s.arg?.() || []));
const index = (id) => STEG.findIndex((s) => s.id === id);

let H = {};
export const guideHandlingar = (h) => { H = h; };
export const guideAktiv = () => !S.guide.klar && S.guide.steg < STEG.length;
const steget = () => STEG[S.guide.steg];
export const guideSteg = () => (guideAktiv() ? steget().id : null);
export const guideSyns = () => synligt;

function ga(till) {
  S.guide.steg = till;
  // intro_klar = standardnamnet (tornets guidekolumn)
  if (till >= STEG.length) { S.guide.klar = true; H.st8?.('guide_klar'); H.st8?.('intro_klar'); H.klar?.(); } else H.st8?.('guide_' + STEG[till].id);
  spara();
}
const framat = () => ga(S.guide.steg + 1);
// guiden avslutas utan att räknas som hoppad (gåvan redan öppnad när steget skulle visas)
export const slutfor = () => { if (guideAktiv()) ga(STEG.length); };
export function hoppaOver() { S.guide.klar = true; spara(); H.st8?.('guide_hoppad'); }
export function startaOm() { S.guide = { steg: 0, klar: false }; spara(); }

// main.js anropar för varje tryck som träffade en yta
// synligt = steget ritades i förra bildrutan; steg med fran/klara räknas bara när de syns (annars gick
// ledtrådssteget vidare tyst av ett tryck på lampan på bana 2)
let synligt = false;
export function guideTryck(id) {
  const s = guideAktiv() && steget();
  if (s && s.vanta && id.startsWith(s.vanta) && (synligt || (s.fran == null && s.klara == null))) framat();
}
// händelser från banan: en del lades ut, kulorna kördes, banan löstes
export function guideHandelse(h) {
  if (!guideAktiv()) return;
  const nu = S.guide.steg;
  if (h === 'lagd' && nu === index('dra')) framat();
  else if (h === 'kor' && nu <= index('kor')) ga(index('titta'));
  else if (h === 'vinst' && nu <= index('titta')) ga(index('nasta'));
  else if (h === 'roterad' && nu === index('vand') && synligt) framat();
}
// bana 1 medan spelaren bygger (main.js, varje bildruta): steget följer det som ligger på tavlan, även när
// ledtråden, ångra eller papperskorgen ändrade den. tom = inga delar ute, ratt = lösningen ligger, slut = tom låda
export function guideBana({ tom, ratt, slut }) {
  if (!guideAktiv()) return;
  const id = steget().id, till = (n) => { S.guide.steg = index(n); spara(); };
  if (id === 'dra') { if (ratt || slut) framat(); }
  else if (tom && (id === 'kor' || id === 'titta')) till('dra');
  else if (ratt && id === 'titta') till('kor');
}
// dra-stegets mål: lådans fack och rutan (main.js sätter dem varje bildruta), y = var bubblan ska stå
export const guideMal = { fran: null, till: null, y: null, golv: null, tak: null };

// ---------- ritningen ----------
const blink = (t) => (Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.gul1);
function kant(x, y, w, h, f) { rect(x - 1, y - 1, w + 2, 1, f); rect(x - 1, y + h, w + 2, 1, f); rect(x - 1, y, 1, h, f); rect(x + w, y, 1, h, f); }
// alla ytor som ska tryckas, sammanslagna till en ruta
function omslut(lista) {
  if (!lista.length) return null;
  const x0 = Math.min(...lista.map((z) => z.x)), y0 = Math.min(...lista.map((z) => z.y));
  const x1 = Math.max(...lista.map((z) => z.x + z.w)), y1 = Math.max(...lista.map((z) => z.y + z.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
// tona ner allt utom ett hål runt rutan r
function tona(r) {
  g.globalAlpha = r ? 0.62 : 0.5;
  if (!r) rect(0, 0, V.W, V.H, PAL.natt);
  else {
    rect(0, 0, V.W, r.y, PAL.natt); rect(0, r.y + r.h, V.W, V.H - r.y - r.h, PAL.natt);
    rect(0, r.y, r.x, r.h, PAL.natt); rect(r.x + r.w, r.y, V.W - r.x - r.w, r.h, PAL.natt);
  }
  g.globalAlpha = 1;
}
// pratbubblan: Bram till vänster, texten till höger
const BX = 34;
function matt(s, okKnapp) {
  const bw = Math.min(V.W - 12, 232), tw = bw - BX - 8;
  return { bw, tw, bh: Math.max(40, wrap(texten(s), tw).length * LINE + 22) + (okKnapp ? 22 : 0) };
}
// ritar bubblan vid y (inom skärmen) och svarar med dess ruta; knapparna läggs av den som anropar
function bubbla(s, y, okKnapp, t) {
  const { bw, tw, bh } = matt(s, okKnapp);
  const bx = Math.round((V.W - bw) / 2), by = Math.round(Math.max(V.top + 4, Math.min(V.H - V.bot - bh - 4, y ?? V.top + 26)));
  panel(bx, by, bw, bh, 'pap');
  g.drawImage(bram(s.bram || 'sta', Math.floor(t * 2) % 2), bx + 4, by + 5);
  stycke(texten(s), bx + BX, by + 9, tw, { color: PAL.ink });
  return { x: bx, y: by, w: bw, h: bh };
}
function bubblansKnappar(b, okKnapp) {
  const s = T(['Skip guide', 'Hoppa över']), hw = Math.max(58, textW(s) + 12);   // bredd efter texten (nl, de, it var för långa)
  knapp('guide_hoppa', b.x + b.w - hw - 6, b.y + b.h - 4, hw, 14, s, hoppaOver, { farg: 'tra', nyp: 6 });
  if (okKnapp) knapp('guide_ok', b.x + BX, b.y + b.h - 28, 60, 18, 'OK', framat, { farg: 'gul' });
}
// en liten gul pil som studsar mot knappen
function pil(b, r, t) {
  const ax = Math.round(Math.max(b.x + 12, Math.min(b.x + b.w - 12, r.x + r.w / 2))), d = Math.floor(t * 3) % 2;
  const nedat = b.y < r.y;
  for (let i = 0; i < 4; i++) rect(ax - 3 + i, nedat ? b.y + b.h + 1 + i + d : b.y - 2 - i - d, 7 - 2 * i, 1, PAL.gul1);
}
function hand(x, y) {
  rect(x, y, 3, 8, PAL.kontur); rect(x + 1, y + 1, 1, 7, PAL.vit);
  rect(x - 1, y + 6, 9, 7, PAL.kontur); rect(x, y + 7, 7, 5, PAL.vit); rect(x, y + 11, 7, 1, PAL.vit2);
  rect(x + 3, y + 5, 2, 2, PAL.kontur); rect(x + 5, y + 5, 2, 2, PAL.kontur);
}

// ritas sist i varje bildruta. ctx = { var: 'kvarn'|'spel', ruta: rutans namn eller null, laget, nr (-1 = dagens), klara }
export function ritaGuide(ctx, t) {
  synligt = false;
  if (!guideAktiv()) return;
  const s = steget();
  if (s.var !== (ctx.ruta || ctx.var)) return;
  if (s.fran != null && (ctx.nr ?? 0) < s.fran) return;
  if (s.klara != null && (ctx.klara ?? 0) < s.klara) return;
  synligt = true;
  if (s.lage === 'fri' && ctx.laget === 'kor') return;   // låt kulorna rulla i fred

  // under lådan om bubblan (och «Hoppa över», 10 under) ryms före knapparna; annars ovanför lådan, eller överst
  // om målrutan ligger där (vid 430 punkter och på franska täckte bubblan förr KÖR-raden, rapporten 19 dec).
  // Fria steg på banan står också där, så att de inte täcker tratten och översta raderna.
  const underLadan = () => {
    const { bh } = matt(s, false), { till: m, golv, tak } = guideMal;
    let y = guideMal.y;
    if (golv != null && y + bh + 10 > golv) {
      y = tak - bh - 10;
      if (s.lage === 'dra' && m && m.y + m.h > y - 2) y = V.top + 26;
    }
    return y;
  };
  if (s.lage === 'fri' && ctx.laget === 'klar') {
    const j = nyaZonerMed('justera')[0];
    if (!j) return;   // banan är löst, vinstrutan är på väg
    const r = { x: Math.round(j.x - 3), y: Math.round(j.y - 3), w: Math.round(j.w + 6), h: Math.round(j.h + 6) };
    kant(r.x, r.y, r.w, r.h, blink(t));   // ingen nedtoning: prickarna på tavlan visar var kulan gick
    const b = bubbla(MISS, r.y - matt(MISS, false).bh - 14, false, t);
    pil(b, r, t); bubblansKnappar(b, false);
    return;
  }
  if (s.lage === 'fri' && ctx.var === 'spel' && !ctx.ruta && guideMal.y != null) {
    bubblansKnappar(bubbla(s, underLadan(), false, t), false);
    return;
  }
  if (s.lage === 'dra') {
    bubblansKnappar(bubbla(s, underLadan(), false, t), false);
    const { fran, till } = guideMal;
    if (!fran || !till) return;
    kant(fran.x, fran.y, fran.w, fran.h, blink(t)); kant(till.x, till.y, till.w, till.h, blink(t));
    const k = Math.min(1, (t % 1.6) / 1.2), mitt = (z) => [z.x + z.w / 2, z.y + z.h / 2];
    const [ax, ay] = mitt(fran), [bx, by] = mitt(till);
    hand(Math.round(ax + (bx - ax) * k), Math.round(ay + (by - ay) * k));
    return;
  }
  const lista = s.vanta ? nyaZonerMed(s.vanta) : [];
  const r0 = omslut(lista), r = r0 && { x: Math.round(r0.x - 3), y: Math.round(r0.y - 3), w: Math.round(r0.w + 6), h: Math.round(r0.h + 6) };
  if (r || s.lage !== 'fri') tona(r);
  if (r) kant(r.x, r.y, r.w, r.h, blink(t));
  const okKnapp = s.lage === 'ok' || (s.vanta && !r);
  // bubblan ovanför knappen om den sitter i nedre halvan, annars under; utan knapp mitt på (eller överst om fri)
  const { bh } = matt(s, okKnapp);
  const y = r ? (r.y + r.h / 2 > V.H / 2 ? r.y - bh - 14 : r.y + r.h + 9) : s.lage === 'fri' ? V.top + 26 : V.H / 2 - bh / 2;
  const b = bubbla(s, y, okKnapp, t);
  if (r) { pil(b, r, t); baraZon(lista, null); } else if (s.lage !== 'fri') baraZon(null, null);
  bubblansKnappar(b, okKnapp);   // efter blocket, annars går de inte att trycka på
}
