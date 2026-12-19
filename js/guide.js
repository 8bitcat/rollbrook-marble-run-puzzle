// Rollbrook – guiden (grundregel 1c): spelaren gör för att komma framåt. Pekar ett steg på en knapp går guiden
// vidare först när spelaren trycker på just den; resten av skärmen är nedtonad och knappen lyser. Bara steg som enbart
// förklarar har «OK». Guiden kan hoppas över och startas om från inställningarna (Så spelar man).
import { g, V, PAL, rect, panel, stycke, knapp, nyaZonerMed, baraZon, wrap, LINE } from './skarm.js';
import { S, spara, kostKok, bodInne } from './lager.js';
import { T } from './sprak.js';

// var: var steget gäller ('byn' | 'dyk' | rutans namn) · zon: id-prefix som ska tryckas · ok: bara förklaring
const STEG = [
  { id: 'grav', var: 'byn', zon: 'grav', text: ['Pim lives in a cosy burrow above a deep, dark cave. Tap DIG! to start your first dive.', 'Pim bor i ett mysigt gryt ovanför en djup, mörk grotta. Tryck på GRÄV! för att börja din första dykning.'] },
  { id: 'start', var: 'forbered', zon: 'dyk_start', text: ['Here you choose drill, lamp and beetle friend before each dive. Tap DIG!', 'Här väljer du borr, lampa och skalbaggsvän före varje dykning. Tryck på GRÄV!'] },
  { id: 'dra', var: 'dyk', text: ['Drag anywhere on the screen to move Pim. The drill attacks critters by itself. Critters drop glimmer. Walk over it to collect it and fill the blue bar at the bottom.', 'Dra var som helst på skärmen för att flytta Pim. Borren anfaller krypen av sig själv. Krypen tappar glimmer. Gå över det för att plocka upp det och fylla den blå stapeln längst ner.'], fri: true },
  { id: 'val', var: 'val', zon: 'kort', text: ['Level up! Tap one card. Each pick makes a weapon or skill stronger.', 'Ny nivå! Tryck på ett kort. Varje val gör ett vapen eller en egenskap starkare.'] },
  { id: 'kok', var: 'byn', zon: 'stuga_kok', text: ['Back home! Spend glimmer in Granny\'s Kitchen on upgrades that last for every dive.', 'Hemma igen! Använd glimret i Mormors kök till förbättringar som gäller i varje dykning.'] },
  { id: 'bod', var: 'byn', zon: 'stuga_bod', text: ['The Mushroom Shed grows glimmer while you are away. Tap it. Tap Harvest to collect the glimmer. Then dig again and go deeper!', 'Svampboden odlar glimmer medan du är borta. Tryck på den. Tryck på Skörda för att ta glimret. Gräv sedan igen och kom djupare!'] },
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
  if (h === 'dra' && s === 'dra') nasta();
  else if (h === 'val' && s === 'dra') { S.guide.steg = STEG.findIndex((x) => x.id === 'val'); spara(); }
  // Pim föll eller vände hem utan vaktvalet: hoppa till byns steg
  else if (h === 'slut' && STEG.findIndex((x) => x.id === s) < STEG.findIndex((x) => x.id === 'kok')) { S.guide.steg = STEG.findIndex((x) => x.id === 'kok'); spara(); }
}

// ritas sist i varje bildruta. ctx = { var: 'byn'|'dyk', ruta: namn eller null, data }
export function ritaGuide(ctx, t) {
  if (!guideAktiv()) return;
  const s = nu();
  const plats = ctx.ruta || ctx.var;
  if (s.var !== plats) { if (!(s.var === 'stuga' && ctx.ruta === 'stuga')) return; }
  if (s.var === 'stuga' && ctx.data?.k !== (s.id === 'kop' ? 'kok' : 'bod')) return;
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
  else by = s.fri ? V.top + 64 : Math.round(V.H / 2 - bh / 2);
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
