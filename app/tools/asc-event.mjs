try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Händelser i App Store (In-App Events) för Rollbrook: Marble Run Puzzle via API (rapporten p6, 21 dec 2026). Händelsen
// syns på produktsidan och i sökresultaten. Kopierad från mobilfabriken/app/tools/asc-event.mjs med Rollbrooks app-id.
// Länken rollbrook://dagens öppnar dagens bana (js/main.js, självuppdatering 1.0.2; schemat finns i bygge 2 och 3).
// Nyckeln (94H7H2CY53, App Manager) läses bara för att signera anropen – skrivs aldrig ut.
//   node app/tools/asc-event.mjs lage                  händelserna och deras läge
//   node app/tools/asc-event.mjs skapa [id]            skapa/uppdatera händelsen, texterna och tiderna
//   node app/tools/asc-event.mjs bilder <id>           kortet (1920×1080) och sidan (1080×1920) per språk ur app/store/event/<id>/
//   node app/tools/asc-event.mjs skicka <id> [--forbered]  skicka händelsen till App Review (Carl valde p6 i rapporten;
//                                                      appstore.md: inskick utan att fråga). --forbered lägger den bara i
//                                                      det öppna utkastet från asc-app.mjs skicka --forbered.
// Bilderna görs med tools/event-bilder.mjs. Apple: inga emojier i texterna.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const APPAR = { rollbrook: '6849536313' };
const appAv = () => APPAR.rollbrook;
const APPMAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n, exp: n + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// App Store-språk → bildmapp (app/store/event/<id>/<mapp>/, tools/event-bilder.mjs)
export const BILDMAPP = { 'en-US': 'en', sv: 'sv', 'es-ES': 'es', 'de-DE': 'de', 'fr-FR': 'fr', it: 'it', 'pt-BR': 'br', 'nl-NL': 'nl', no: 'nb', da: 'da', fi: 'fi', pl: 'pl', id: 'id', tr: 'tr', ms: 'ms' };
// text per språk: [namn ≤30, kort ≤50, lång ≤120]. Kulans och banans namn är spelets egna (js/i18n).
export const EVENTS = {
  // Vårfloden i kvarnen (rapporten p6): dagens bana (samma för alla, färst delar toppar veckans lista) och Bubbliga kulan,
  // som bara finns på dagens bana (js/data.js skal.bubbla). Veckan efter att 1.0 släpptes (21 dec), i tre veckor.
  varfloden: {
    ref: 'Spring Flood 2026', lank: 'rollbrook://dagens', badge: 'CHALLENGE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-22T08:00:00Z', start: '2026-12-28T08:00:00Z', slut: '2027-01-18T08:00:00Z',
    text: {
      'en-US': ['Spring Flood at the Mill', 'Win the Bubbly marble in the daily level', 'A new level every day, the same for everyone. Use the fewest parts, top the weekly list and win the Bubbly marble.'],
      sv: ['Vårfloden i kvarnen', 'Vinn den Bubbliga kulan på dagens bana', 'En ny bana varje dag, samma för alla. Använd minst delar, toppa veckans lista och vinn den Bubbliga kulan.'],
      'de-DE': ['Frühlingsflut in der Mühle', 'Hol dir die Murmel Blubbernd im Tageslevel', 'Jeden Tag ein neues Level für alle. Nutze die wenigsten Teile, führe die Wochenliste an und hol die Murmel Blubbernd.'],
      'fr-FR': ['La crue du printemps au moulin', 'Gagne la bille Bulleuse au niveau du jour', 'Un nouveau niveau chaque jour pour tous. Utilise le moins de pièces, mène le classement et gagne la bille Bulleuse.'],
      'es-ES': ['La crecida del molino', 'Gana la canica Burbujeante en el nivel diario', 'Un nivel nuevo cada día para todos. Usa menos piezas, lidera la lista semanal y gana la canica Burbujeante.'],
      it: ['La piena di primavera', 'Vinci la biglia A bolle nel livello del giorno', 'Un nuovo livello ogni giorno per tutti. Usa meno pezzi, guida la classifica della settimana e vinci la biglia A bolle.'],
      'pt-BR': ['A cheia da primavera no moinho', 'Ganhe a bolinha Borbulhante na fase do dia', 'Uma fase nova por dia para todos. Use menos peças, lidere a lista da semana e ganhe a bolinha Borbulhante.'],
      'nl-NL': ['Voorjaarsvloed bij de molen', 'Win de knikker Bubbels in het dagelijkse level', 'Elke dag een nieuw level voor iedereen. Gebruik de minste onderdelen, sta bovenaan de weeklijst en win knikker Bubbels.'],
      da: ['Forårsfloden i møllen', 'Vind kuglen Boblet på dagens bane', 'En ny bane hver dag, den samme for alle. Brug færrest dele, top ugens liste og vind kuglen Boblet.'],
      no: ['Vårflommen i mølla', 'Vinn kula Boblete på dagens bane', 'En ny bane hver dag, lik for alle. Bruk færrest deler, topp ukelisten og vinn kula Boblete.'],
      fi: ['Kevättulva myllyllä', 'Voita Kuplainen kuula päivän kentässä', 'Uusi kenttä joka päivä kaikille. Käytä vähiten osia, nouse viikon listan kärkeen ja voita Kuplainen kuula.'],
      pl: ['Wiosenna powódź w młynie', 'Zdobądź kulkę Bąbelki w poziomie dnia', 'Nowy poziom codziennie dla wszystkich. Użyj najmniej części, prowadź w rankingu tygodnia i zdobądź kulkę Bąbelki.'],
      tr: ['Değirmende Bahar Seli', 'Günlük seviyede Baloncuklu bilyeyi kazan', 'Herkes için her gün yeni bir seviye. En az parçayı kullan, haftalık listede zirveye çık ve Baloncuklu bilyeyi kazan.'],
      id: ['Banjir Musim Semi di Kincir', 'Menangkan kelereng Gelembung di level harian', 'Level baru tiap hari untuk semua. Pakai bagian paling sedikit, puncaki daftar mingguan, menangkan kelereng Gelembung.'],
      ms: ['Banjir Musim Bunga di Kilang', 'Menangi guli Bergelembung di aras harian', 'Aras baharu setiap hari untuk semua. Guna bahagian paling sedikit, dahului senarai mingguan, menangi guli Bergelembung.'],
    },
  },
};
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
  if (/\p{Extended_Pictographic}/u.test(n + k + lang)) throw new Error(`${id} ${l}: emoji i texten`);
  if (!BILDMAPP[l]) throw new Error(`${id}: okänt språk ${l}`);
}
const dagar = (E) => (Date.parse(E.slut) - Date.parse(E.start)) / 864e5;
for (const [id, E] of Object.entries(EVENTS)) if (dagar(E) > 31) throw new Error(`${id}: ${dagar(E).toFixed(1)} dagar (högst 31)`);

const finns = async (app) => alla(`/v1/apps/${app}/appEvents?limit=50`);
const [, , cmd, a1] = process.argv;
if (!cmd) console.log('node app/tools/asc-event.mjs lage | skapa [id] | bilder <id> | skicka <id>');
if (cmd === 'lage') {
  for (const e of await finns(APPAR.rollbrook)) {
    const lok = await alla(`/v1/appEvents/${e.id}/localizations?limit=50`);
    let bilder = 0;
    for (const l of lok) bilder += (await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)).length;
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge, e.attributes.deepLink, JSON.stringify(e.attributes.territorySchedules?.[0] ? { publish: e.attributes.territorySchedules[0].publishStart, start: e.attributes.territorySchedules[0].eventStart, slut: e.attributes.territorySchedules[0].eventEnd, länder: e.attributes.territorySchedules[0].territories?.length } : {}), `${lok.length} språk, ${bilder} bilder`);
  }
}
if (cmd === 'skapa') {
  const terr = (await alla('/v1/territories?limit=200')).map((t) => t.id).filter((t) => t !== 'CHN');   // appen finns inte i Kina
  if (a1 && !EVENTS[a1]) throw new Error(`okänd händelse: ${a1}`);
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    const APP = appAv(E);
    let ev = (await finns(APP)).find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, ...(E.lank ? { deepLink: E.lank } : {}), badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
      territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
    await steg(`händelse ${id}`, async () => {
      if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      return `skapad ${ev.id}`;
    });
    if (!ev) continue;
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [locale, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const E = EVENTS[a1], mapp = path.join(APPMAPP, 'store', 'event', a1 || '');
  const ev = (await finns(appAv(E))).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
  for (const l of lok) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, f = path.join(mapp, BILDMAPP[loc] || 'en', fil);
      await steg(`  ${a1} ${loc} ${typ}`, async () => {
        if (!fs.existsSync(f)) throw new Error(`saknas: ${f} – kör node app/tools/event-bilder.mjs`);
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  const E = EVENTS[a1], APP = appAv(E);
  const ev = (await finns(APP)).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    // Apple tillåter ett öppet utkast per plattform: ett som inte skickats än (READY_FOR_REVIEW) används i stället för ett nytt
    const utkast = (await get(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW&limit=5`)).data?.[0];
    const sub = utkast ? { data: utkast } : await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    // --forbered: lägg bara händelsen i utkastet (samma inskick som appversionen, som asc-app.mjs skicka sedan skickar)
    if (process.argv.includes('--forbered')) return `lagd i utkastet ${sub.data.id} (inte skickat)`;
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
