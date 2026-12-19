// Rollbrook – startskärmen: bävrarnas kvarn vid bäcken. Varje våning är en del av kvarnen; en klar våning lyser och
// vattenhjulet snurrar fortare. Stora SPELA tar nästa bana direkt; gåvan, dagens bana, butiken och kulsamlingen
// ligger ett tryck bort (grundregel 2).
import { g, V, PAL, rect, px, panel, knapp, zon, skriv, prick, textW, skugga, band } from './skarm.js';
import * as RT from './ritning.js';
import { S, nastaBana, vaningOppen, vaningKlar, klaraPaVaning, gavaKlar, svitNu, obegransat, ager, idag, stjarnorTot, ladaErbjudande, mastareTot, ANTAL_BANOR } from './lager.js';
import { VANINGAR, PER_VANING, BYGGDA_VANINGAR } from './data.js';
import { T, tal } from './sprak.js';

export const K = { millX: 0, millW: 0, markY: 0 };
// en våning som just blev klar tänds fönster för fönster, hjulet snurrar fort och pokalen stiger (rapporten a5)
let tand = null;
export const nedrakning = (ms) => { const m = Math.max(0, Math.floor(ms / 60000)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
export function tandVaning(v) { tand = { v, t0: performance.now() }; }
export const tandPagar = () => !!tand && (performance.now() - tand.t0) < 4000;

export function ritaKvarn(t, oppna) {
  const markY = V.H - V.bot - 118;
  K.markY = markY;
  // himlen (platta band) och moln
  rect(0, 0, V.W, markY, '#9cd4f0');
  rect(0, Math.round(markY * 0.55), V.W, Math.round(markY * 0.45), '#b4e0f4');
  rect(0, Math.round(markY * 0.8), V.W, markY, '#c8e8f4');
  for (let i = 0; i < 3; i++) { const m = RT.moln(i), x = ((i * 97 + t * (4 + i)) % (V.W + 60)) - 40; g.drawImage(m, Math.round(x), V.top + 30 + i * 34); }
  // kullar i salvia
  for (let x = 0; x < V.W; x++) { const h = Math.round(18 + Math.sin(x / 23) * 6 + Math.sin(x / 9) * 2); rect(x, markY - h, 1, h, x % 7 ? PAL.salv2 : PAL.salv3); rect(x, markY - h, 1, 1, PAL.salv1); }
  // marken
  for (let x = 0; x < V.W; x += 16) for (let y = markY; y < V.H; y += 16) g.drawImage(RT.gras(((x >> 4) * 7 + (y >> 4) * 3) % 4), x, y);
  // bäcken
  const bY = markY + 8;
  for (let x = 0; x < V.W; x += 32) g.drawImage(RT.back(Math.floor(t * 5) % 4), x, bY);
  rect(0, bY - 1, V.W, 1, PAL.salv3); rect(0, bY + 14, V.W, 1, PAL.vit2);

  // kvarnen
  const n = VANINGAR.length, mw = Math.min(140, V.W - 92);
  const mx = Math.round(V.W / 2 - mw / 2 - 18);
  K.millX = mx; K.millW = mw;
  const golv = bY - 2;
  const grund = RT.grund(mw);
  g.drawImage(grund, mx - 4, golv - grund.height);
  const vh = Math.max(30, Math.min(72, Math.floor((golv - grund.height - 34 - (V.top + 64)) / n)));
  let y = golv - grund.height - vh;
  const nasta = nastaBana(), nastaV = Math.floor(nasta / PER_VANING);
  VANINGAR.forEach((vd, i) => {
    let lage = vd.snart ? 'snart' : vaningKlar(i) ? 'klar' : vaningOppen(i) ? 'pagar' : 'last';
    const ta = tand && tand.v === i ? (performance.now() - tand.t0) / 1000 : null;
    const nf = Math.max(2, Math.floor(mw / 46));
    if (ta != null && ta < nf * 0.4 + 0.2) {
      // fönstren tänds ett i taget: den släckta våningen, med den tända versionens fönsterkolumner ovanpå
      lage = 'pagar';
      g.drawImage(RT.vaning(mw, i, 'pagar', vh), mx, y);
      const tandBild = RT.vaning(mw, i, 'klar', vh), tanda = Math.min(nf, Math.floor(ta / 0.4) + 1);
      for (let j = 0; j < tanda; j++) { const fx = Math.round((j + 0.5) * mw / nf) - 7; g.drawImage(tandBild, fx, 0, 14, vh, mx + fx, y, 14, vh); }
    } else g.drawImage(RT.vaning(mw, i, lage, vh), mx, y);
    if (ta != null && ta >= nf * 0.4 && ta < nf * 0.4 + 1.6) {
      const a = ta - nf * 0.4, lyft = Math.round(a * 30), tr = RT.ikon('trofe');
      if (a < 1.2 || Math.floor(a * 10) % 2) g.drawImage(tr, Math.round(mx + mw / 2 - tr.width / 2), Math.round(y + vh / 2 - tr.height / 2 - lyft));
    }
    // skylten på våningen
    const s = vd.snart ? T(['Soon', 'Snart']) : lage === 'last' ? '' : `${klaraPaVaning(i)}/${PER_VANING}`;
    const sw = Math.max(26, textW(s) + 8);
    rect(mx + mw - sw - 2, y + 2, sw, 10, PAL.kontur); rect(mx + mw - sw - 1, y + 3, sw - 2, 8, vd.snart ? PAL.sten1 : PAL.pap1);
    if (s) skriv(s, mx + mw - sw / 2 - 2, y + 4, { align: 'c', color: PAL.ink });
    if (lage === 'last') g.drawImage(RT.ikon('las'), mx + mw - 22, y - 1);
    if (lage === 'klar') g.drawImage(RT.stjarna(true), mx + 3, y + 2);
    if (i === nastaV && lage === 'pagar' && Math.floor(t * 2) % 2) prick(mx + 6, y + 6);
    zon('van' + i, mx, y, mw, vh, () => oppna('banval', { v: i }), { ljud: 'tap', nyp: 0 });
    y -= vh;
  });
  const tak = RT.tak(mw);
  g.drawImage(tak, mx - 8, y + vh - tak.height + 4);
  // vattenhjulet: snurrar fortare för varje klar bana (står stilla innan första banan)
  const klara = Math.min(ANTAL_BANOR, Object.keys(S.stjarnor).length);
  const fart = (klara === 0 ? 0 : 1.2 + klara * 0.12) * (tandPagar() ? 3 : 1);
  const f = Math.floor(t * fart * 2) % 8;
  const hj = RT.hjul(f, ager('guld'));
  const hx = mx + mw - 6, hy = golv - hj.height + 14;
  g.drawImage(hj, hx, hy);
  // vattnet som faller på hjulet (när det snurrar)
  if (fart > 0) for (let i = 0; i < 6; i++) { const yy = hy - 6 + ((t * 40 + i * 9) % 30); rect(hx + 36 + (i % 2), Math.round(yy), 2, 3, PAL.vat1); }
  rect(hx + 30, hy - 10, 16, 3, PAL.tra2); rect(hx + 30, hy - 10, 16, 1, PAL.tra1);
  // buskar och Bram
  // markskugga under allt som står på marken (ritas före föremålet)
  const b0 = RT.buske(0), b1 = RT.buske(1), br = RT.bram('sta', 0);
  skugga(mx - 26 + b0.width / 2, golv - 1, Math.round(b0.width / 2)); skugga(V.W - 22 + b1.width / 2, golv - 1, Math.round(b1.width / 2));
  skugga(mx - 30 + br.width / 2, golv - 1, Math.round(br.width * 0.38));
  g.drawImage(b0, mx - 26, golv - 12); g.drawImage(b1, V.W - 22, golv - 10);
  const bf = Math.floor(t * 1.5) % 6 === 5 ? 3 : Math.floor(t * 2) % 2;
  g.drawImage(RT.bram('sta', bf), mx - 30, golv - 32);

  // HUD: svit och ledtrådar till vänster, inställningar till höger
  // Droppen och lampan har korta texter (rapporten 19 dec: de såg ut som räknare fast de öppnar gåvan och butiken).
  // Får texterna inte plats före knapparna till höger visas bara siffrorna.
  const hy0 = V.top + 4, sv = svitNu(), led = S.ledtradar;
  const ledTal = obegransat() ? '∞' : String(led);
  let tSvit = T(['{0} in a row', '{0} i rad'], sv);
  let tLed = !obegransat() && led === 1 ? T(['1 hint', '1 ledtråd']) : T(['{0} hints', '{0} ledtrådar'], ledTal);
  const mt = mastareTot(), stjTxt = String(stjarnorTot()), stjW = mt ? 17 + textW(stjTxt) + 16 + textW(String(mt)) + 6 : 46;
  const bredd = (s) => Math.max(34, 22 + textW(s) + 4);
  if (4 + bredd(tSvit) + 4 + bredd(tLed) + 4 + stjW > V.W - 54) { tSvit = String(sv); tLed = ledTal; }
  const w1 = bredd(tSvit), x2 = 4 + w1 + 4, w2 = bredd(tLed), x3 = x2 + w2 + 4;
  panel(4, hy0 - 1, w1, 18, 'pap');
  g.drawImage(RT.ikon('droppe'), 6, hy0);
  skriv(tSvit, 24, hy0 + 5, { color: PAL.ink });
  zon('svit', 4, hy0 - 1, w1, 18, () => oppna('gava'), { ljud: 'tap' });
  panel(x2, hy0 - 1, w2, 18, 'pap');
  g.drawImage(RT.ikon('ledtrad'), x2 + 2, hy0);
  skriv(tLed, x2 + 20, hy0 + 5, { color: PAL.ink });
  zon('ledhud', x2, hy0 - 1, w2, 18, () => oppna('butik'), { ljud: 'tap' });
  if (x3 + stjW <= V.W - 54) {
    panel(x3, hy0 - 1, stjW, 18, 'pap');
    g.drawImage(RT.stjarna(true), x3 + 3, hy0 + 3);
    skriv(stjTxt, x3 + 17, hy0 + 5, { color: PAL.ink });
    // mästarstjärnorna bredvid (rapporten s4)
    if (mt) { const mx2 = x3 + 17 + textW(stjTxt) + 4; g.drawImage(RT.stjarna('m'), mx2, hy0 + 3); skriv(String(mt), mx2 + 13, hy0 + 5, { color: PAL.rod3 }); }
  }
  knapp('install', V.W - 26, hy0 - 1, 22, 18, '', () => oppna('install'), { farg: 'tra', ikon: RT.ikon('kugge') });
  // startpaketet syns så länge det gäller: lådan med nedräkningen under knapparna (rapporten p5)
  const lk = S.erbj.lada ? ladaErbjudande() : null;
  if (lk) {
    const s = nedrakning(lk), lw = textW(s) + 26, lx = V.W - 4 - lw, ly = hy0 + 21;
    panel(lx, ly, lw, 18, 'pap');
    g.drawImage(RT.ikon('butik'), lx + 3, ly + 1);
    skriv(s, lx + 21, ly + 6, { color: PAL.rod3 });
    zon('lada_skylt', lx, ly, lw, 18, () => oppna('erbjudande', { k: 'lada', kvar: ladaErbjudande }), { ljud: 'tap' });
  }
  knapp('vanner', V.W - 50, hy0 - 1, 22, 18, '', () => oppna('vanner'), { farg: 'tra', ikon: RT.ikon('vanner') });

  // knapparna nere
  const ky = bY + 22, kw = V.kw - 16, kx = V.kx + 8;
  const vn = Math.floor(nasta / PER_VANING);
  knapp('spela', kx, ky, kw, 30, T(['PLAY  Level {0}', 'SPELA  Bana {0}'], nasta + 1), () => oppna('spela', { nr: nasta }), { farg: 'gron', ikon: RT.ikon('kor') });
  const tw = Math.floor((kw - 3 * 4) / 4), ty = ky + 36;
  const flikar = [
    ['gava', T(['Gift', 'Gåva']), 'gava', 'rod', gavaKlar()],
    ['dagens', T(['Daily', 'Dagens']), 'dagens', 'bla', !(S.dagens.datum === idag() && S.dagens.gjord)],
    ['butik', T(['Shop', 'Butik']), 'butik', 'gul', false],
    ['samling', T(['Marbles', 'Kulor']), 'samling', 'tra', false],
  ];
  flikar.forEach(([id, s, ik, farg, prk], i) => {
    const x = kx + i * (tw + 4);
    knapp('flik_' + id, x, ty, tw, 34, '', () => oppna(id), { farg });
    g.drawImage(RT.ikon(ik), Math.round(x + tw / 2 - 8), ty + 3);
    skriv(s, x + tw / 2, ty + 21, { align: 'c', color: farg === 'gul' || farg === 'tra' ? PAL.ink : PAL.vit, shadow: 'rgba(0,0,0,0.25)' });
    if (prk && Math.floor(t * 2) % 2) prick(x + tw - 5, ty + 3);
  });
  // våningens namn på en björkskylt vid ån (förr lös vit text med blå kant)
  band(V.W / 2, ky - 17, T(VANINGAR[Math.min(vn, BYGGDA_VANINGAR - 1)].namn));
}
