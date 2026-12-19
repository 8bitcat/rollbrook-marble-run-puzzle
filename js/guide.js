// Rollbrook – guiden (grundregel 1c): spelaren gör för att komma framåt. Pekar ett steg på en knapp går guiden
// vidare först när spelaren trycker på just den; resten av skärmen är nedtonad och knappen lyser. Bara steg som enbart
// förklarar har «OK». Guiden kan hoppas över och startas om från inställningarna (Så spelar man).
import { g, V, PAL, rect, panel, stycke, knapp, nyaZonerMed, baraZon, wrap, LINE } from './skarm.js';
import { S, spara } from './lager.js';
import { T } from './sprak.js';

// var: var steget gäller ('spel' | 'kvarn' | rutans namn) · zon: id-prefix som ska tryckas · ok: bara förklaring
// dra: spelaren drar en del från lådan till rutan som lyser (handen visar hur)
const STEG = [
  { id: 'dra', var: 'spel', dra: true, text: ['Hi, I\'m Bram! The marbles must reach the cup with their colour. Drag a chute from the box to the glowing square.', 'Hej, jag är Bram! Kulorna ska ner i koppen med samma färg. Dra en ränna från lådan till rutan som lyser.'] },
  { id: 'kor', var: 'spel', zon: 'kor', text: ['Now tap RUN and watch the marbles roll.', 'Tryck nu på KÖR och se kulorna rulla.'] },
  { id: 'titta', var: 'spel', fri: true, tyst: true, text: ['If a marble misses, tap Adjust, move or flip a part (tap it) and run again.', 'Missar en kula: tryck på Justera, flytta eller vänd en del (tryck på den) och kör igen.'] },
  { id: 'nasta', var: 'vinst', zon: 'vinst_nasta', text: ['The water wheel turns again! Fewer parts give more stars. Tap Next level.', 'Vattenhjulet snurrar igen! Färre delar ger fler stjärnor. Tryck på Nästa bana.'] },
  { id: 'ledtrad', var: 'spel', zon: 'ledtrad', ok: true, text: ['Stuck? The bulb is a hint: it puts one part in the right place. You get new hints every day from the gift in the mill.', 'Kör du fast? Lampan är en ledtråd: den lägger en del på rätt plats. Nya ledtrådar får du varje dag av gåvan i kvarnen.'] },
];

let H = {};
export const guideHandlingar = (h) => { H = h; };
export const guideAktiv = () => !S.guide.klar && S.guide.steg < STEG.length;
const nu = () => STEG[S.guide.steg];
export const guideSteg = () => (guideAktiv() ? nu().id : null);

function nasta() {
  S.guide.steg++;
  if (S.guide.steg >= STEG.length) { S.guide.klar = true; H.st8?.('guide_klar'); H.klar?.(); }
  else H.st8?.('guide_' + nu().id);
  spara();
}
export function hoppaOver() { S.guide.klar = true; spara(); H.st8?.('guide_hoppad'); }
export function startaOm() { S.guide = { steg: 0, klar: false }; spara(); }

// spelaren tryckte på en yta (main.js anropar för varje träff)
export function guideTryck(id) {
  if (!guideAktiv()) return;
  const s = nu();
  if (s.zon && id.startsWith(s.zon) && (!s.om || s.om())) nasta();
}
// händelser från spelet
export function guideHandelse(h) {
  if (!guideAktiv()) return;
  const s = nu().id;
  if (h === 'lagd' && s === 'dra') nasta();
  else if (h === 'kor' && (s === 'dra' || s === 'kor')) { S.guide.steg = STEG.findIndex((x) => x.id === 'titta'); spara(); }
  else if (h === 'vinst' && STEG.findIndex((x) => x.id === s) <= STEG.findIndex((x) => x.id === 'titta')) { S.guide.steg = STEG.findIndex((x) => x.id === 'nasta'); spara(); }
}
// var dra-steget ska peka: lådans plats och målrutan (sätts av main.js varje bildruta)
export const guideMal = { fran: null, till: null };

// ritas sist i varje bildruta. ctx = { var: 'byn'|'dyk', ruta: namn eller null, data }
export function ritaGuide(ctx, t) {
  if (!guideAktiv()) return;
  const s = nu();
  const plats = ctx.ruta || ctx.var;
  if (s.var !== plats) return;
  if (s.id === 'titta' && ctx.laget === 'kor') return;   // låt kulorna rulla i fred
  if (s.dra) return ritaDra(s, t);
  const villkor = !s.om || s.om();
  const lista = s.zon && villkor ? nyaZonerMed(s.zon) : [];
  const z = lista.length ? lista.reduce((a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; }) : null;
  const visaOk = s.ok || (s.zon && !villkor) || (s.zon && !z);
  const text = T(villkor ? s.text : s.annars);

  // nedtonat runt den utpekade knappen
  if (z) {
    const p = 3, x0 = Math.round(z.x - p), y0 = Math.round(z.y - p), x1 = Math.round(z.x + z.w + p), y1 = Math.round(z.y + z.h + p);
    g.globalAlpha = 0.62;
    rect(0, 0, V.W, y0, PAL.natt); rect(0, y1, V.W, V.H - y1, PAL.natt); rect(0, y0, x0, y1 - y0, PAL.natt); rect(x1, y0, V.W - x1, y1 - y0, PAL.natt);
    g.globalAlpha = 1;
    const lys = Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.gul1;
    rect(x0 - 1, y0 - 1, x1 - x0 + 2, 1, lys); rect(x0 - 1, y1, x1 - x0 + 2, 1, lys); rect(x0 - 1, y0, 1, y1 - y0, lys); rect(x1, y0, 1, y1 - y0, lys);
  } else if (!s.fri) { g.globalAlpha = 0.5; rect(0, 0, V.W, V.H, PAL.natt); g.globalAlpha = 1; }

  // textrutan: ovanför knappen om den sitter långt ner, annars nedanför
  const bw = Math.min(V.W - 16, 224), rader = wrap(text, bw - 20).length, bh = rader * LINE + 22 + (visaOk ? 22 : 0);
  let by;
  if (z) by = z.y + z.h / 2 > V.H / 2 ? Math.round(z.y - bh - 12) : Math.round(z.y + z.h + 12);
  else by = s.fri ? V.top + 26 : Math.round(V.H / 2 - bh / 2);
  by = Math.max(V.top + 4, Math.min(V.H - V.bot - bh - 4, by));
  const bx = Math.round((V.W - bw) / 2);
  panel(bx, by, bw, bh, 'pap');
  stycke(text, bx + 10, by + 9, bw - 20, { color: PAL.ink });
  // pil mot knappen
  if (z) {
    const ax = Math.round(Math.max(bx + 12, Math.min(bx + bw - 12, z.x + z.w / 2))), studs = Math.floor(t * 3) % 2;
    if (by < z.y) for (let i = 0; i < 4; i++) rect(ax - 3 + i, by + bh + 1 + i + studs, 7 - i * 2, 1, PAL.gul1);
    else for (let i = 0; i < 4; i++) rect(ax - 3 + i, by - 2 - i - studs, 7 - i * 2, 1, PAL.gul1);
  }

  if (z) baraZon(lista, null);
  else if (!s.fri) baraZon(null, null);
  // hoppa över och OK ligger överst
  knapp('guide_hoppa', bx + bw - 64, by + bh - 4, 58, 14, T(['Skip guide', 'Hoppa över']), () => hoppaOver(), { farg: 'tra', nyp: 6 });
  if (visaOk) knapp('guide_ok', bx + 10, by + bh - 28, 60, 18, 'OK', () => nasta(), { farg: 'gul' });
}

// dra-steget: inget blockeras, handen visar vägen från lådan till rutan
function ritaDra(s, t) {
  const { fran, till } = guideMal;
  const text = T(s.text);
  const bw = Math.min(V.W - 16, 224), rader = wrap(text, bw - 20).length, bh = rader * LINE + 22;
  const bx = Math.round((V.W - bw) / 2), by = guideMal.y ?? V.top + 26;
  panel(bx, by, bw, bh, 'pap');
  stycke(text, bx + 10, by + 9, bw - 20, { color: PAL.ink });
  knapp('guide_hoppa', bx + bw - 64, by + bh - 4, 58, 14, T(['Skip guide', 'Hoppa över']), () => hoppaOver(), { farg: 'tra', nyp: 6 });
  if (!fran || !till) return;
  const lys = Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.gul1;
  for (const z of [fran, till]) { rect(z.x - 1, z.y - 1, z.w + 2, 1, lys); rect(z.x - 1, z.y + z.h, z.w + 2, 1, lys); rect(z.x - 1, z.y, 1, z.h, lys); rect(z.x + z.w, z.y, 1, z.h, lys); }
  // handen glider från lådan till rutan
  const a = (t % 1.6) / 1.2, k = Math.min(1, a), x = Math.round(fran.x + fran.w / 2 + (till.x + till.w / 2 - fran.x - fran.w / 2) * k), y = Math.round(fran.y + fran.h / 2 + (till.y + till.h / 2 - fran.y - fran.h / 2) * k);
  hand(x, y);
}
function hand(x, y) {
  rect(x, y, 3, 8, PAL.kontur); rect(x + 1, y + 1, 1, 7, PAL.vit);
  rect(x - 1, y + 6, 9, 7, PAL.kontur); rect(x, y + 7, 7, 5, PAL.vit); rect(x, y + 11, 7, 1, PAL.vit2);
  rect(x + 3, y + 5, 2, 2, PAL.kontur); rect(x + 5, y + 5, 2, 2, PAL.kontur);
}
