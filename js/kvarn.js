// Rollbrook – startskärmen: bävrarnas kvarn vid bäcken. Varje våning är en del av kvarnen; en klar våning lyser och
// vattenhjulet snurrar fortare. Stora SPELA tar nästa bana direkt; gåvan, dagens bana, butiken och kulsamlingen
// ligger ett tryck bort (grundregel 2).
import { g, V, PAL, rect, px, panel, knapp, zon, skriv, prick, textW, skugga, band } from './skarm.js';
import * as RT from './ritning.js';
import { S, nastaBana, vaningOppen, vaningKlar, klaraPaVaning, gavaKlar, svitNu, obegransat, ager, idag, stjarnorTot, ladaErbjudande, mastareTot, ANTAL_BANOR } from './lager.js';
import { VANINGAR, PER_VANING, BYGGDA_VANINGAR, VISADE_VANINGAR } from './data.js';
import { T, tal } from './sprak.js';
import { priceText } from './shop.js';

export const K = { millX: 0, millW: 0, markY: 0 };
// en våning som just blev klar tänds fönster för fönster, hjulet snurrar fort och pokalen stiger (rapporten a5)
let tand = null;
// Kvarnen byggs synligt (rapporten s5): varje klar bana på en våning sätter en rörlig del bakom fönstren.
// MEK[i] = [fönster, del, ordning]: kugghjul, kulhiss, kvarnsten och kedja i den ordning banorna klaras.
const MEK = [[0, 'kugg'], [1, 'hiss'], [2, 'kugg2'], [0, 'sten'], [1, 'kula2'], [2, 'kedja'], [1, 'kugg3'], [0, 'kugg4'], [2, 'hjul'], [1, 'lampa'], [0, 'kedja2'], [2, 'kugg5'], [1, 'kula3'], [0, 'flagga'], [2, 'kugg6']];
// x, fy = fönstrets glas (12 bildpunkter brett), ih = glasets höjd
function mekanik(ix, iy, ih, typ, t, j) {
  const f = Math.floor(t * 4 + j), M = PAL.tra4, M2 = PAL.sten2;
  const kg = (r, x, y, q = 0) => g.drawImage(RT.miniKugg(r, f + q), ix + x, iy + y);
  switch (typ) {
    case 'kugg': kg(2, 0, 0); break;
    case 'kugg4': kg(2, 5, 3, 1); break;
    case 'kugg3': kg(2, 6, ih - 7); break;
    case 'kugg2': kg(3, 0, ih - 9); break;
    case 'hjul': kg(2, 0, 0, 1); break;
    case 'kugg5': kg(2, 5, 3); break;
    case 'kugg6': kg(1, 7, ih - 5, 1); break;
    case 'sten': rect(ix, iy + ih - 4, 12, 4, PAL.sten3); rect(ix, iy + ih - 4, 12, 1, PAL.sten1); rect(ix + (f % 4) * 3, iy + ih - 3, 2, 2, PAL.sten4); break;
    case 'hiss': case 'kula2': case 'kula3': {
      if (typ === 'hiss') { rect(ix + 1, iy, 1, ih, M); rect(ix + 5, iy, 1, ih, M); }
      const fas = (t * 0.6 + (typ === 'kula2' ? 0.33 : typ === 'kula3' ? 0.66 : 0)) % 1, ky = Math.round(iy + ih - 3 - fas * (ih - 4));
      const [c, l] = typ === 'kula3' ? [PAL.gras3, PAL.gras0] : typ === 'kula2' ? [PAL.bla1, PAL.bla0] : [PAL.rod1, PAL.rod0];
      rect(ix + 2, ky, 3, 3, c); px(ix + 2, ky, l);
      break;
    }
    case 'kedja': case 'kedja2': { const kx = typ === 'kedja' ? ix + 10 : ix + 11; for (let yy = 0; yy < ih; yy++) px(kx, iy + yy, (yy + f) % 3 ? M2 : M); break; }
    case 'lampa': rect(ix + 8, iy, 1, 2, M); rect(ix + 7, iy + 2, 3, 3, Math.floor(t * 2) % 2 ? PAL.vit : PAL.gul0); rect(ix + 7, iy + 2, 3, 1, PAL.rod2); break;
    case 'flagga': rect(ix + 8, iy, 1, 4, M); rect(ix + 9, iy, 2 + (f % 2), 2, PAL.rod1); break;
    default: break;
  }
}
export function tandVaning(v) { tand = { v, t0: performance.now() }; }
export const tandPagar = () => !!tand && (performance.now() - tand.t0) < 4000;

export function ritaKvarn(t, oppna) {
  const markY = V.H - V.bot - 118;
  K.markY = markY;
  // himlen i platta band, moln, kullar och träd
  const him = ['#8cccf0', '#a0d6f2', '#b6e0f4', '#cceaf4', '#e2f2ee'];
  him.forEach((c, i) => rect(0, Math.round(markY * [0, 0.3, 0.52, 0.7, 0.84][i]), V.W, markY, c));
  for (let i = 0; i < 4; i++) { const m = RT.moln(i), x = ((i * 83 + 20 + t * (3 + i)) % (V.W + 70)) - 50; g.drawImage(m, Math.round(x), V.top + 26 + i * 41); }
  g.drawImage(RT.kullar(V.W), 0, markY - 68);
  // marken
  for (let x = 0; x < V.W; x += 16) for (let y = markY; y < V.H; y += 16) g.drawImage(RT.gras(((x >> 4) * 7 + (y >> 4) * 3 + (((x >> 4) * (y >> 4)) % 3)) % 4), x, y);
  // bäcken med strandkant, vass och stenar
  const bY = markY + 8;
  rect(0, bY - 3, V.W, 3, PAL.salv3); rect(0, bY - 1, V.W, 1, PAL.pap4);
  for (let x = 0; x < V.W; x += 32) g.drawImage(RT.back(Math.floor(t * 5) % 4), x, bY);
  rect(0, bY + 16, V.W, 1, PAL.pap4); rect(0, bY + 17, V.W, 1, PAL.gras3);

  // kvarnen
  const n = Math.min(VISADE_VANINGAR, VANINGAR.length), mw = Math.min(140, V.W - 92);
  const mx = Math.round(V.W / 2 - mw / 2 - 18);
  K.millX = mx; K.millW = mw;
  const golv = bY - 2;
  skugga(mx - 10, golv - 1, 14); g.drawImage(RT.trad(0), mx - 32, golv - 55);
  skugga(V.W - 14, golv - 1, 14); g.drawImage(RT.trad(1), V.W - 33, golv - 55);
  skugga(mx + mw / 2, golv, Math.round(mw / 2) + 8, 3);
  const grund = RT.grund(mw);
  g.drawImage(grund, mx - 4, golv - grund.height);
  const vh = Math.max(30, Math.min(72, Math.floor((golv - grund.height - 42 - (V.top + 62)) / n)));
  let y = golv - grund.height - vh;
  const nasta = nastaBana(), nastaV = Math.floor(nasta / PER_VANING);
  // sex våningar åt gången: spelarens våning och den ovanför syns alltid. De nedre nås med pilarna i våningens ruta.
  const forsta = Math.max(0, Math.min(nastaV - (n - 2), VANINGAR.length - n));
  VANINGAR.slice(forsta, forsta + n).forEach((vd, j) => {
    const i = forsta + j;
    let lage = vd.snart ? 'snart' : vaningKlar(i) ? 'klar' : vaningOppen(i) ? 'pagar' : 'last';
    const ta = tand && tand.v === i ? (performance.now() - tand.t0) / 1000 : null;
    const nf = RT.antalFonster(mw), { fy: fy0, fh } = RT.fonsterY(vh);
    if (ta != null && ta < nf * 0.4 + 0.2) {
      // fönstren tänds ett i taget: den släckta våningen, med den tända versionens fönsterkolumner ovanpå
      lage = 'pagar';
      g.drawImage(RT.vaning(mw, i, 'pagar', vh), mx, y);
      const tandBild = RT.vaning(mw, i, 'klar', vh), tanda = Math.min(nf, Math.floor(ta / 0.4) + 1);
      for (let j = 0; j < tanda; j++) { const fx = RT.fonsterX(mw, j) - 4; g.drawImage(tandBild, fx, 0, 24, vh, mx + fx, y, 24, vh); }
    } else g.drawImage(RT.vaning(mw, i, lage, vh), mx, y);
    // delarna bakom fönstren: en per klar bana; den nyaste glittrar första gångerna kvarnen visas
    if (lage === 'pagar' || lage === 'klar') {
      const kl = Math.min(MEK.length, klaraPaVaning(i)), fy = y + fy0;
      for (let q = 0; q < kl; q++) { const [j0, typ] = MEK[q], j = j0 % nf; mekanik(mx + RT.fonsterX(mw, j) + 2, fy + 2, fh - 4, typ, t, j0); }
      const sett = (S.sett.mek || {})[i] || 0;
      if (kl > sett && kl > 0) {
        const j = MEK[kl - 1][0] % nf;
        if (Math.floor(t * 3) % 2) prick(mx + RT.fonsterX(mw, j) + 15, fy);
        if (!K.mekT) K.mekT = performance.now();
        if (performance.now() - K.mekT > 4000) { S.sett.mek = { ...(S.sett.mek || {}), [i]: kl }; K.mekT = 0; }
      }
    }
    if (ta != null && ta >= nf * 0.4 && ta < nf * 0.4 + 1.6) {
      const a = ta - nf * 0.4, lyft = Math.round(a * 30), tr = RT.ikon('trofe');
      if (a < 1.2 || Math.floor(a * 10) % 2) g.drawImage(tr, Math.round(mx + mw / 2 - tr.width / 2), Math.round(y + vh / 2 - tr.height / 2 - lyft));
    }
    // skylten på våningen
    const s = vd.snart ? T(['Soon', 'Snart']) : lage === 'last' ? '' : `${klaraPaVaning(i)}/${PER_VANING}`;
    // skylten hänger i den fria delen till höger om fönstren: antalet klara banor, stjärnan eller låset
    const smx = mx + mw - 21, smy = y + Math.round((vh - 5) / 2);
    if (lage === 'last') g.drawImage(RT.ikon('las'), smx - 8, smy - 7);
    else {
      const sw = Math.max(26, textW(s) + 7), sy = lage === 'klar' ? smy + 1 : smy - 5;
      rect(smx - (sw >> 1) + 1, sy, sw - 2, 12, PAL.kontur); rect(smx - (sw >> 1), sy + 1, sw, 10, PAL.kontur);
      rect(smx - (sw >> 1) + 1, sy + 1, sw - 2, 10, lage === 'klar' ? PAL.gul0 : PAL.pap0); rect(smx - (sw >> 1) + 1, sy + 9, sw - 2, 2, lage === 'klar' ? PAL.gul2 : PAL.pap2);
      skriv(s, smx, sy + 2, { align: 'c', color: PAL.ink });
      if (lage === 'klar') g.drawImage(RT.stjarna(true), smx - 5, sy - 12);
      else if (i === nastaV && Math.floor(t * 2) % 2) prick(smx + (sw >> 1) - 1, sy);
    }
    zon('van' + i, mx, y, mw, vh, () => oppna('banval', { v: i }), { ljud: 'tap', nyp: 0 });
    y -= vh;
  });
  const tak = RT.tak(mw);
  const ty0 = y + vh - tak.height + 3;
  // röken ur skorstenen: tre moln som växer
  for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; g.globalAlpha = q > 0.75 ? 0.5 : 0.9; g.drawImage(RT.rok(Math.min(3, Math.floor(q * 4))), Math.round(mx - 8 + (mw + 16) * 0.74 + 1 + q * 9), Math.round(ty0 - 6 - q * 20)); g.globalAlpha = 1; }
  g.drawImage(tak, mx - 8, ty0);
  // vattenhjulet: snurrar fortare för varje klar bana (står stilla innan första banan)
  const klara = Math.min(ANTAL_BANOR, Object.keys(S.stjarnor).length);
  const fart = (klara === 0 ? 0 : 1.2 + klara * 0.12) * (tandPagar() ? 3 : 1);
  const f = Math.floor(t * fart * 2) % 8;
  const hj = RT.hjul(f, ager('guld'));
  const hx = mx + mw - 6, hy = golv - hj.height + 14;
  g.drawImage(hj, hx, hy);
  // vattenrännan ut ur kvarnen, på en stolpe, och vattnet som faller på hjulet
  const rx = hx + 1, ry = hy - 9, rw = 32;
  rect(rx + 26, ry + 5, 3, 14, PAL.tra3); rect(rx + 26, ry + 5, 1, 14, PAL.tra1);
  rect(rx - 1, ry, rw + 1, 7, PAL.kontur); rect(rx, ry + 1, rw - 1, 5, PAL.tra2); rect(rx, ry + 1, rw - 1, 1, fart > 0 ? PAL.vat1 : PAL.tra0); rect(rx, ry + 2, rw - 1, 1, PAL.tra1); rect(rx, ry + 5, rw - 1, 1, PAL.tra4);
  for (const nx of [6, 18]) rect(rx + nx, ry + 1, 2, 5, PAL.sten3);
  if (fart > 0) {
    const vx = rx + rw - 1, fas = Math.floor(t * 12);
    for (let i = 0; i < 24; i++) { const b = i < 3 ? i : 3; rect(vx + b, ry + 1 + i, 4, 1, (i + 60 - fas % 60) % 6 < 2 ? PAL.vit : (i - fas % 60 + 60) % 6 < 4 ? PAL.vat0 : PAL.vat1); }
    // stänk och skum där hjulet möter bäcken
    for (let i = 0; i < 5; i++) rect(hx + 12 + i * 6 + (fas + i) % 3, bY + 2 + (i + fas) % 2, 4, 1, PAL.vit);
    for (let i = 0; i < 3; i++) px(vx + 5 + (fas + i * 3) % 5, ry + 22 - (fas * 2 + i * 5) % 7, PAL.vat0);
  }
  // buskar och Bram
  // markskugga under allt som står på marken (ritas före föremålet)
  const b0 = RT.buske(0), b1 = RT.buske(1), br = RT.bram('sta', 0);
  skugga(mx - 26 + b0.width / 2, golv - 1, Math.round(b0.width / 2)); skugga(V.W - 22 + b1.width / 2, golv - 1, Math.round(b1.width / 2));
  const brX = Math.max(1, mx - 30);
  skugga(brX + br.width / 2, golv - 1, Math.round(br.width * 0.38));
  g.drawImage(b0, mx - 29, golv - 13); g.drawImage(b1, V.W - 18, golv - 12);
  g.drawImage(RT.vass(1), V.W - 13, bY + 1); g.drawImage(RT.vass(1), Math.round(V.W * 0.16), bY + 2);
  const bf = Math.floor(t * 1.5) % 6 === 5 ? 3 : Math.floor(t * 2) % 2;
  g.drawImage(RT.bram('sta', bf), brX, golv - 32);

  // HUD: svit och ledtrådar till vänster, inställningar till höger
  // Droppen och lampan har korta texter (rapporten 19 dec: de såg ut som räknare fast de öppnar gåvan och butiken).
  // Får texterna inte plats före knapparna till höger visas bara siffrorna.
  const hy0 = V.top + 4, sv = svitNu(), led = S.ledtradar;
  const ledTal = obegransat() ? '∞' : String(led);
  let tSvit = sv === 1 ? T(['1 day', '1 dag']) : T(['{0} days', '{0} dagar'], sv);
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
  // startpaketet: lådan och dess pris under knapparna de första dagarna (ingen nedräkning, den finns kvar i butiken)
  const lk = S.erbj.lada ? ladaErbjudande() : null;
  if (lk) {
    const s = priceText('lada'), lw = textW(s) + 26, lx = V.W - 4 - lw, ly = hy0 + 21;
    panel(lx, ly, lw, 18, 'pap');
    g.drawImage(RT.ikon('butik'), lx + 3, ly + 1);
    skriv(s, lx + 21, ly + 6, { color: PAL.rod3 });
    zon('lada_skylt', lx, ly, lw, 18, () => oppna('erbjudande', { k: 'lada' }), { ljud: 'tap' });
  }
  knapp('vanner', V.W - 50, hy0 - 1, 22, 18, '', () => oppna('vanner'), { farg: 'tra', ikon: RT.ikon('vanner') });

  // blommor i gräset under knapparna
  for (let i = 0; i * 34 < V.W; i++) { const x = i * 34 + ((i * 13) % 17), y0 = bY + 98 + ((i * 7) % 9); if (y0 + 12 < V.H) g.drawImage(RT.blommor(i), x, y0); }

  // knapparna nere
  const ky = bY + 22, kw = V.kw - 16, kx = V.kx + 8;
  const vn = Math.floor(nasta / PER_VANING);
  // Verkstaden (rapporten s2) öppnas efter bana 3: en liten knapp till höger om SPELA
  const vk = klaraPaVaning(0) >= 3 || Object.keys(S.stjarnor).length >= 3;
  knapp('spela', kx, ky, vk ? kw - 34 : kw, 30, T(['PLAY  Level {0}', 'SPELA  Bana {0}'], nasta + 1), () => oppna('spela', { nr: nasta }), { farg: 'gron', ikon: RT.ikon('kor') });
  if (vk) knapp('verkstad', kx + kw - 30, ky, 30, 30, '', () => oppna('verkstad'), { farg: 'bla', ikon: RT.ikon('bygg') });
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
