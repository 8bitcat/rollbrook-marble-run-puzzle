// Rollbrook – repris att dela (rapporten s3): efter tre stjärnor körs banan igen i dubbel fart, och tavlan
// spelas in bildruta för bildruta ur spelets egen duk (bildpunkterna i 1×, inga kameror och ingen skalning).
// Bilderna blir en GIF (egen kodare nedan, pixelgrafik har få färger) som delas med appens App Store-länk.
//   börja(rekt)          rektangeln på duken som spelas in (tavlan med skylten ovanför)
//   fanga(steg)          anropas efter varje ritad bildruta medan banan körs; tar en bild var 16:e fysiksteg
//   klar() → Uint8Array  GIF-filen (två gånger förstorad, loopar)
//   dela(gif, text, url) delningsrutan: vår plugin Dela (app/plugins/dela, från bygge 1.0.1), annars webbens delning,
//                        annars nedladdning. Svarar 'delad', 'avbruten' eller 'nej'.
import { g } from './skarm.js';

const STEG_PER_BILD = 16;   // 16/120 s speltid per bild …
const FORDROJ = 7;          // … visas i 7/100 s: ungefär dubbel fart
const MAX_BILDER = 140;     // högst 18 s speltid
const SKALA = 2;

export const REC = { aktiv: false, rekt: null, bilder: [], senast: -1 };

export function borja(rekt) {
  Object.assign(REC, { aktiv: true, rekt: { x: Math.round(rekt.x), y: Math.round(rekt.y), w: Math.round(rekt.w), h: Math.round(rekt.h) }, bilder: [], senast: -1 });
}
export function fanga(steg) {
  if (!REC.aktiv || REC.bilder.length >= MAX_BILDER) return;
  const n = Math.floor(steg / STEG_PER_BILD);
  if (n === REC.senast) return;
  REC.senast = n;
  const { x, y, w, h } = REC.rekt;
  try { REC.bilder.push(g.getImageData(x, y, w, h).data.slice()); } catch { REC.aktiv = false; }
}
export function avbryt() { REC.aktiv = false; REC.bilder = []; }

// ---------- GIF ----------
// palett: alla färger i bilderna (pixelgrafik har sällan över 255). Fler än så: färgerna avrundas tills de ryms.
function palett(bilder) {
  for (let bort = 0; bort <= 4; bort++) {
    const m = (0xff << bort) & 0xff, karta = new Map();
    for (const d of bilder) for (let i = 0; i < d.length; i += 4) {
      const c = ((d[i] & m) << 16) | ((d[i + 1] & m) << 8) | (d[i + 2] & m);
      if (!karta.has(c)) { karta.set(c, karta.size); if (karta.size > 256) break; }
    }
    if (karta.size <= 256) return { karta, m };
  }
  throw new Error('för många färger');
}
// LZW-kodningen enligt GIF89a (minsta kodstorlek 8), med en hashtabell i stället för strängar
function lzw(index, ut) {
  const min = 8, clear = 1 << min, eoi = clear + 1;
  let storlek = min + 1, nasta = eoi + 1, buf = 0, bitar = 0;
  const block = [];
  const skriv = (kod) => {
    buf |= kod << bitar; bitar += storlek;
    while (bitar >= 8) { block.push(buf & 0xff); buf >>>= 8; bitar -= 8; }
  };
  const tab = new Map();
  skriv(clear);
  let pre = index[0];
  for (let i = 1; i < index.length; i++) {
    const c = index[i], nyckel = (pre << 8) | c, hit = tab.get(nyckel);
    if (hit !== undefined) { pre = hit; continue; }
    skriv(pre);
    if (nasta < 4096) { tab.set(nyckel, nasta++); if (nasta > (1 << storlek) && storlek < 12) storlek++; }
    else { skriv(clear); tab.clear(); storlek = min + 1; nasta = eoi + 1; }
    pre = c;
  }
  skriv(pre); skriv(eoi);
  if (bitar > 0) block.push(buf & 0xff);
  ut.push(min);
  for (let i = 0; i < block.length; i += 255) { const del = block.slice(i, i + 255); ut.push(del.length, ...del); }
  ut.push(0);
}
export function klar() {
  REC.aktiv = false;
  const bilder = REC.bilder;
  if (!bilder.length) return null;
  const { w, h } = REC.rekt, W = w * SKALA, H = h * SKALA;
  const { karta, m } = palett(bilder);
  const ut = [];
  const ord = (v) => ut.push(v & 0xff, (v >> 8) & 0xff);
  ut.push(...[...'GIF89a'].map((c) => c.charCodeAt(0)));
  ord(W); ord(H); ut.push(0xf7, 0, 0);                                   // global palett med 256 platser
  const pal = new Array(256 * 3).fill(0);
  for (const [c, i] of karta) { pal[i * 3] = (c >> 16) & 0xff; pal[i * 3 + 1] = (c >> 8) & 0xff; pal[i * 3 + 2] = c & 0xff; }
  ut.push(...pal);
  ut.push(0x21, 0xff, 11, ...[...'NETSCAPE2.0'].map((c) => c.charCodeAt(0)), 3, 1, 0, 0, 0);   // loopa för alltid
  const index = new Uint8Array(W * H);
  bilder.forEach((d, n) => {
    const sist = n === bilder.length - 1;
    ut.push(0x21, 0xf9, 4, 0x04); ord(sist ? 200 : FORDROJ); ut.push(0, 0);   // sista bilden står kvar 2 s
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, c = ((d[i] & m) << 16) | ((d[i + 1] & m) << 8) | (d[i + 2] & m), p = karta.get(c);
      for (let yy = 0; yy < SKALA; yy++) for (let xx = 0; xx < SKALA; xx++) index[(y * SKALA + yy) * W + x * SKALA + xx] = p;
    }
    ut.push(0x2c); ord(0); ord(0); ord(W); ord(H); ut.push(0);
    lzw(index, ut);
  });
  ut.push(0x3b);
  REC.bilder = [];
  return new Uint8Array(ut);
}

// ---------- dela ----------
const base64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
export async function dela(gif, text, url, namn = 'rollbrook-replay.gif') {
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  const avbrot = (e) => /cancel|abort/i.test(String(e?.message || e?.name || e));
  if (P?.Dela?.fil) {
    try { const r = await P.Dela.fil({ data: base64(gif), namn, text, url }); return r?.delad ? 'delad' : 'avbruten'; }
    catch (e) { return avbrot(e) ? 'avbruten' : 'nej'; }
  }
  try {
    const fil = new File([gif], namn, { type: 'image/gif' });
    if (navigator.canShare?.({ files: [fil] })) { await navigator.share({ files: [fil], text: `${text} ${url}` }); return 'delad'; }
  } catch (e) { if (avbrot(e)) return 'avbruten'; }
  if (P) return 'nej';   // appen utan delningspluginen (bygge 1.0): ingen nedladdning i en webbvy
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([gif], { type: 'image/gif' })); a.download = namn;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return 'delad';
  } catch { return 'nej'; }
}
// finns delningen av filer? (i 1.0-bygget saknas pluginerna: då visas inte knappen)
export function kanDela() {
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  if (P) return !!P.Dela?.fil;
  return true;
}
