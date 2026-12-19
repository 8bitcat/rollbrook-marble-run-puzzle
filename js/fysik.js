// Rollbrook – kulbanans fysik (Matter.js). Samma kod körs i spelet och i Node (tools/losare.mjs), så att varje bana
// provas med sin lösning innan den släpps. Fast tidssteg (1/120 s) och kulor utan rotation (inertia = Infinity):
// samma delar på samma platser ger samma resultat varje gång (konceptets största risk).
//
// Tavlan: 8 kolumner × 12 rader, en ruta = 24 bildpunkter. Rad 0 har hinkarna som släpper kulorna, rad 11 kopparna.
// Banans karta skrivs som 12 strängar med 8 tecken:
//   .  tom            #  sten (fast)          1–4  hink (kulorna i bana.kulor[n-1])
//   r  ränna åt höger l  ränna åt vänster      v    tratt          o  studs
//   x  växel (börjar åt höger)  X  växel (börjar åt vänster)
//   m  magnetränna åt höger     n  magnetränna åt vänster
//   t  tunnel in (paras i ordning med T)        T    tunnel ut
//   R B G Y  på rad 11: kopp i färgen · på andra rader: färgsluss (bara den färgen faller igenom)
//   h  hiss som släpper ut åt höger  H  hiss åt vänster   (våning 4: lyfter kulan två rader och släpper den åt sidan)
//   u  tunnel in som spelaren lägger U  tunnel ut          (våning 5: paras i den ordning de lades ut)
//   k  kugghjulsränna, börjar åt höger  K  börjar åt vänster (våning 6: vänds av sig själv var 1,4 s)
// Delar spelaren lägger ut har samma tecken (ränna, tratt, studs, växel, magnet, sluss, hiss, tunnel, kugghjul)
// och ligger i bana.lada.

export const KOL = 8, RAD = 12, C = 24, BW = KOL * C, BH = RAD * C;
export const R_KULA = 4;
export const FARGER = ['R', 'B', 'G', 'Y'];
const KAT = { R: 0x0002, B: 0x0004, G: 0x0008, Y: 0x0010 };
const KAT_FAST = 0x0001, KAT_SLUSS = 0x0020, KAT_SENSOR = 0x0040;
export const DT = 1000 / 120;
export const STEG_PER_S = 120;
export const SLAPP_S = 0.7;              // en kula var 0,7 s ur varje hink
export const MAX_S = 30;                 // längsta körningen

export const ROTERBAR = { r: 'l', l: 'r', x: 'X', X: 'x', m: 'n', n: 'm', h: 'H', H: 'h', u: 'U', U: 'u', k: 'K', K: 'k' };
export const HISS_RADER = 2;             // hissen lyfter kulan två rader
export const KUGG_S = 1.4;               // kugghjulsrännan vänds var 1,4 s (två släpptider)
const HISS_FART = 1.2, KUGG_VINKEL = 0.46, KUGG_STEG = 14;
export const DELNAMN = {
  r: 'ramp', l: 'ramp', v: 'tratt', o: 'studs', x: 'vaxel', X: 'vaxel', m: 'magnet', n: 'magnet',
  R: 'sluss', B: 'sluss', G: 'sluss', Y: 'sluss', h: 'hiss', H: 'hiss', u: 'tunnel', U: 'tunnel', k: 'kugg', K: 'kugg',
};

// tunnlarna: kartans t/T i ordning, sedan spelarens u/U i den ordning de lades ut
export function allaTunnlar(bana, delar = []) {
  const fasta = tolka(bana).tunnlar;
  const ins = delar.filter((d) => d.t === 'u'), uts = delar.filter((d) => d.t === 'U');
  const egna = ins.map((a, i) => ({ in: { k: a.k, r: a.r }, ut: uts[i] ? { k: uts[i].k, r: uts[i].r } : null, egen: true })).filter((p) => p.ut);
  return [...fasta, ...egna];
}

// tolkar kartan till en lista med fasta saker
export function tolka(bana) {
  const fast = [], hinkar = [], koppar = [];
  const tin = [], tut = [];
  bana.karta.forEach((rad, r) => {
    for (let k = 0; k < KOL; k++) {
      const t = rad[k] || '.';
      if (t === '.') continue;
      if (t >= '1' && t <= '4') { hinkar.push({ k, r, kulor: bana.kulor[+t - 1] }); continue; }
      if (r === RAD - 1 && 'RBGY*'.includes(t)) { koppar.push({ k, r, farg: t }); continue; }
      if (t === 't') { tin.push({ k, r }); continue; }
      if (t === 'T') { tut.push({ k, r }); continue; }
      fast.push({ t, k, r, fast: true });
    }
  });
  const tunnlar = tin.map((a, i) => ({ in: a, ut: tut[i] })).filter((p) => p.ut);
  return { fast, hinkar, koppar, tunnlar };
}

// rutan är upptagen av något fast (då går ingen del att lägga där)
export function upptagen(bana, k, r) {
  if (k < 0 || k >= KOL || r < 1 || r >= RAD - 1) return true;
  const t = bana.karta[r][k];
  return t && t !== '.';
}

// ---------- världen ----------
export function nyVarld(M, bana, delar) {
  const { Engine, Bodies, Composite, Body, Events } = M;
  const engine = Engine.create({ positionIterations: 10, velocityIterations: 8, enableSleeping: false });
  engine.gravity.y = 1; engine.gravity.scale = 0.0011;
  const V = { M, engine, bana, kulor: [], vaxlar: [], magneter: [], tunnlar: [], koppar: [], hissar: [], kuggar: [], lyft: [], tid: 0, steg: 0, klar: false, hinkar: [], handelser: [] };
  const lagg = (b) => { Composite.add(engine.world, b); return b; };
  const statisk = { isStatic: true, friction: 0.02, frictionStatic: 0.01, restitution: 0.15, collisionFilter: { category: KAT_FAST, mask: 0xffff } };
  const planka = (x1, y1, x2, y2, tj = 3, o = {}) => {
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1);
    return Bodies.rectangle(cx, cy, len, tj, { ...statisk, ...o, angle: Math.atan2(y2 - y1, x2 - x1), chamfer: { radius: 1.4 } });
  };

  // ramen: väggar på sidorna
  lagg(Bodies.rectangle(-6, BH / 2, 12, BH * 2, statisk));
  lagg(Bodies.rectangle(BW + 6, BH / 2, 12, BH * 2, statisk));

  const { fast, hinkar, koppar } = tolka(bana);
  const tunnlar = allaTunnlar(bana, delar || []);
  const alla = [...fast, ...(delar || []).map((d) => ({ ...d, fast: false }))];
  // rännor bredvid varandra i samma rad och åt samma håll blir en enda lång ränna (y+3 → y+21 över hela längden)
  const ramp = new Map();
  for (const d of alla) if (d.t === 'r' || d.t === 'l') ramp.set(d.r * 100 + d.k, d);
  for (const d of alla) {
    if (d.t !== 'r' && d.t !== 'l') continue;
    const fore = ramp.get(d.r * 100 + d.k - 1);
    if (fore && fore.t === d.t) continue;
    let n = 1;
    while (ramp.get(d.r * 100 + d.k + n)?.t === d.t) n++;
    for (let i = 0; i < n; i++) ramp.get(d.r * 100 + d.k + i).kedja = { forst: d.k, n };
  }
  for (const d of alla) byggDel(d);

  function byggDel(d) {
    const x = d.k * C, y = d.r * C;
    switch (d.t) {
      case '#': lagg(Bodies.rectangle(x + C / 2, y + C / 2, C, C, statisk)); break;
      case 'r': case 'l': {
        const kd = d.kedja || { forst: d.k, n: 1 };
        if (kd.forst !== d.k) break;                         // kedjans första ränna bygger hela
        const x0 = kd.forst * C, len = kd.n * C, hog = kd.n === 1 ? 5 : 3, lag = kd.n === 1 ? 17 : 21;
        if (d.t === 'r') lagg(planka(x0 - 1, y + hog, x0 + len + 1, y + lag));
        else lagg(planka(x0 - 1, y + lag, x0 + len + 1, y + hog));
        break;
      }
      case 'v':
        lagg(planka(x, y + 1, x + 6, y + 15));
        lagg(planka(x + C, y + 1, x + 18, y + 15));
        break;
      case 'o': lagg(Bodies.circle(x + C / 2, y + C / 2, 6, { ...statisk, restitution: 0.92, friction: 0 })); break;
      case 'x': case 'X': {
        const hoger = d.t === 'x';
        const p = planka(x + 3, y + 6, x + C - 3, y + 18, 3);
        Body.setAngle(p, hoger ? 0.46 : -0.46);
        Body.setPosition(p, { x: x + C / 2, y: y + 13 });
        lagg(p);
        const s = lagg(Bodies.rectangle(x + C / 2, y + C / 2, C - 2, C - 2, { isStatic: true, isSensor: true, collisionFilter: { category: KAT_SENSOR, mask: 0xffff } }));
        V.vaxlar.push({ d, plank: p, sensor: s, hoger, inne: new Set(), k: d.k, r: d.r });
        break;
      }
      case 'm': case 'n': {
        const hoger = d.t === 'm';
        const p = lagg(planka(x - 1, y + 17, x + C + 1, y + 17, 3, { friction: 0 }));
        const s = lagg(Bodies.rectangle(x + C / 2, y + 12, C, 8, { isStatic: true, isSensor: true, collisionFilter: { category: KAT_SENSOR, mask: 0xffff } }));
        V.magneter.push({ d, plank: p, sensor: s, hoger, k: d.k, r: d.r });
        break;
      }
      case 'R': case 'B': case 'G': case 'Y': {
        // färgslussen: en svagt lutande stång som bara kulor i slussens färg faller igenom
        const mask = 0xffff & ~KAT[d.t];
        lagg(planka(x - 1, y + 9, x + C + 1, y + 16, 3, { collisionFilter: { category: KAT_SLUSS, mask }, friction: 0.01 }));
        break;
      }
      case 'h': case 'H': {
        // hissen: en sensor i rutan fångar kulan, som lyfts HISS_RADER rader och släpps ut åt sidan (steg())
        const s = lagg(Bodies.rectangle(x + C / 2, y + 13, C - 8, 18, { isStatic: true, isSensor: true, collisionFilter: { category: KAT_SENSOR, mask: 0xffff } }));
        V.hissar.push({ d, sensor: s, hoger: d.t === 'h', k: d.k, r: d.r, x: x + C / 2, mal: Math.max(1, d.r - HISS_RADER) * C + 8 });
        break;
      }
      case 'k': case 'K': {
        // kugghjulsrännan: en planka som vänds runt mitten av sig själv var KUGG_S sekund
        const hoger = d.t === 'k';
        const p = planka(x + 2, y + 12, x + C - 2, y + 12, 3);
        Body.setAngle(p, hoger ? KUGG_VINKEL : -KUGG_VINKEL);
        Body.setPosition(p, { x: x + C / 2, y: y + 13 });
        lagg(p);
        V.kuggar.push({ d, plank: p, start: hoger, hoger, vinkel: hoger ? KUGG_VINKEL : -KUGG_VINKEL, k: d.k, r: d.r });
        break;
      }
      default: break;
    }
  }

  for (const c of koppar) {
    const x = c.k * C, y = c.r * C;
    lagg(Bodies.rectangle(x + 3.5, y + 15, 3, 18, statisk));
    lagg(Bodies.rectangle(x + C - 3.5, y + 15, 3, 18, statisk));
    lagg(Bodies.rectangle(x + C / 2, y + 22.5, C - 4, 3, statisk));
    V.koppar.push({ ...c, x0: x + 5, x1: x + C - 5, y0: y + 6, y1: y + 22, antal: 0 });
  }
  for (const p of tunnlar) {
    const s = lagg(Bodies.circle(p.in.k * C + C / 2, p.in.r * C + C / 2, 6, { isStatic: true, isSensor: true, collisionFilter: { category: KAT_SENSOR, mask: 0xffff } }));
    V.tunnlar.push({ ...p, sensor: s });
  }
  // hinkarna: kulorna i tur och ordning, varannan hink förskjuten en halv släpptid så att de inte krockar i luften
  hinkar.forEach((h, i) => {
    [...h.kulor].forEach((f, j) => V.hinkar.push({ k: h.k, r: h.r, farg: f, t: 0.35 + j * SLAPP_S + (i % 2) * SLAPP_S / 2, slappt: false }));
  });
  V.hinkar.sort((a, b) => a.t - b.t);

  const arKula = (b) => b.label === 'kula';
  Events.on(engine, 'collisionStart', (ev) => {
    for (const par of ev.pairs) {
      const a = par.bodyA, b = par.bodyB;
      const kula = arKula(a) ? a : arKula(b) ? b : null;
      if (!kula) continue;
      const annan = kula === a ? b : a;
      for (const v of V.vaxlar) if (annan === v.sensor) v.inne.add(kula.id);
      for (const m of V.magneter) if (annan === m.sensor) { Body.setVelocity(kula, { x: m.hoger ? 3.2 : -3.2, y: -0.4 }); V.handelser.push(['magnet', kula.plugin.k]); }
      for (const h of V.hissar) if (annan === h.sensor && !kula.plugin.hiss?.includes(h)) {
        (kula.plugin.hiss || (kula.plugin.hiss = [])).push(h);   // en hiss lyfter samma kula en gång (ingen evig loop)
        kula.collisionFilter.mask = 0;
        V.lyft.push({ kula, h });
        V.handelser.push(['hiss', kula.plugin.k]);
      }
      for (const t of V.tunnlar) if (annan === t.sensor) {
        Body.setPosition(kula, { x: t.ut.k * C + C / 2, y: t.ut.r * C + C / 2 + 2 });
        Body.setVelocity(kula, { x: 0, y: 0.6 });
        V.handelser.push(['tunnel', kula.plugin.k]);
      }
      if (annan.isStatic && !annan.isSensor) {
        const fart = Math.hypot(kula.velocity.x, kula.velocity.y);
        if (fart > 1.1) V.handelser.push([annan.circleRadius ? 'studs' : 'klick', kula.plugin.k, fart]);
      } else if (arKula(annan)) {
        const fart = Math.hypot(kula.velocity.x - annan.velocity.x, kula.velocity.y - annan.velocity.y);
        if (fart > 1.2) V.handelser.push(['klink', kula.plugin.k, fart]);
      }
    }
  });
  Events.on(engine, 'collisionEnd', (ev) => {
    for (const par of ev.pairs) {
      const a = par.bodyA, b = par.bodyB;
      const kula = arKula(a) ? a : arKula(b) ? b : null;
      if (!kula) continue;
      const annan = kula === a ? b : a;
      for (const v of V.vaxlar) if (annan === v.sensor && v.inne.has(kula.id)) {
        v.inne.delete(kula.id);
        v.hoger = !v.hoger;
        Body.setAngle(v.plank, v.hoger ? 0.46 : -0.46);
        V.handelser.push(['vaxel', kula.plugin.k]);
      }
    }
  });
  return V;
}

function slapp(V, h) {
  const { Bodies, Composite } = V.M;
  const k = V.kulor.length;
  const b = Bodies.circle(h.k * C + C / 2, h.r * C + 10, R_KULA, {
    label: 'kula', restitution: 0.12, friction: 0.0005, frictionStatic: 0, frictionAir: 0.05, density: 0.004,
    inertia: Infinity, collisionFilter: { category: KAT[h.farg], mask: 0xffff },
  });
  b.plugin = { k, farg: h.farg };
  Composite.add(V.engine.world, b);
  V.kulor.push({ b, farg: h.farg, k, still: 0, ute: false, kopp: null, rull: 0 });
  V.handelser.push(['slapp', k]);
}

// ett tidssteg (1/120 s)
export function steg(V) {
  if (V.klar) return;
  V.tid += 1 / STEG_PER_S; V.steg++;
  for (const h of V.hinkar) if (!h.slappt && V.tid >= h.t) { h.slappt = true; slapp(V, h); }
  // kugghjulsrännorna: läget följer klockan, och plankan vrids mjukt över KUGG_STEG steg
  for (const q of V.kuggar) {
    const hoger = Math.floor(V.tid / KUGG_S) % 2 === 0 ? q.start : !q.start;
    if (hoger !== q.hoger) { q.hoger = hoger; V.handelser.push(['kugg', -1]); }
    const mal = hoger ? KUGG_VINKEL : -KUGG_VINKEL;
    if (q.vinkel !== mal) {
      const d = (2 * KUGG_VINKEL) / KUGG_STEG;
      q.vinkel = Math.abs(mal - q.vinkel) <= d ? mal : q.vinkel + Math.sign(mal - q.vinkel) * d;
      V.M.Body.setAngle(q.plank, q.vinkel);
    }
  }
  V.M.Engine.update(V.engine, DT);
  // hissarna: kulan åker rakt upp och släpps ut åt sidan när den är framme
  for (let i = V.lyft.length - 1; i >= 0; i--) {
    const { kula, h } = V.lyft[i];
    const y = kula.position.y - HISS_FART;
    if (y > h.mal) { V.M.Body.setPosition(kula, { x: h.x, y }); V.M.Body.setVelocity(kula, { x: 0, y: 0 }); continue; }
    V.M.Body.setPosition(kula, { x: h.x + (h.hoger ? 9 : -9), y: h.mal });
    V.M.Body.setVelocity(kula, { x: h.hoger ? 1.5 : -1.5, y: 0 });
    kula.collisionFilter.mask = 0xffff;
    V.lyft.splice(i, 1);
  }
  let alla = V.hinkar.every((h) => h.slappt);
  for (const k of V.kulor) {
    if (k.ute) continue;
    const p = k.b.position, v = k.b.velocity;
    k.rull += v.x / R_KULA;
    if (p.y > BH + 30 || p.x < -30 || p.x > BW + 30) {
      k.ute = true; k.kopp = null; V.M.Composite.remove(V.engine.world, k.b); V.handelser.push(['plask', k.k]);
      continue;
    }
    const fart = Math.hypot(v.x, v.y);
    k.still = fart < 0.012 ? k.still + 1 : 0;
    const c = V.koppar.find((c) => p.x > c.x0 - 1 && p.x < c.x1 + 1 && p.y > c.y0 && p.y < c.y1 + 2);
    if (c && k.kopp !== c) V.handelser.push(['kopp', k.k, c.farg === k.farg, c.k]);
    k.kopp = c || null;
    if (k.still < 50 || V.lyft.some((l) => l.kula === k.b)) alla = false;
  }
  if (alla || V.tid >= MAX_S) V.klar = true;
}

// resultatet när körningen är klar: hur många kulor i rätt kopp, fel kopp, ute eller fast
export function resultat(V) {
  let ratt = 0, fel = 0, ute = 0, fast = 0;
  for (const k of V.kulor) {
    if (k.ute) ute++;
    else if (k.kopp && k.kopp.farg === k.farg) ratt++;
    else if (k.kopp) fel++;
    else fast++;
  }
  const totalt = V.hinkar.length;
  return { ratt, fel, ute, fast, totalt, klar: ratt === totalt };
}

// kör en hel bana i ett svep (Node-provet och lösaren)
export function korHela(M, bana, delar, o = {}) {
  const V = nyVarld(M, bana, delar);
  if (o.puff) for (const h of V.hinkar) h.t += o.puff;
  while (!V.klar) { steg(V); V.handelser.length = 0; }
  return { ...resultat(V), tid: V.tid, kulor: V.kulor.map((k) => ({ farg: k.farg, x: Math.round(k.b.position.x), y: Math.round(k.b.position.y), ute: k.ute, kopp: k.kopp?.farg || null, koppK: k.kopp ? k.kopp.k : null })) };
}

// spegelvänd bana (dagens bana på udda dagar)
export function spegla(bana) {
  const byt = { r: 'l', l: 'r', x: 'X', X: 'x', m: 'n', n: 'm', h: 'H', H: 'h', k: 'K', K: 'k' };
  const karta = bana.karta.map((rad) => [...rad.padEnd(KOL, '.')].reverse().map((t) => byt[t] || t).join(''));
  const losning = (bana.losning || []).map(([t, k, r]) => [byt[t] || t, KOL - 1 - k, r]);
  return { ...bana, karta, losning, speglad: true };
}
