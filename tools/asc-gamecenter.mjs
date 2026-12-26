try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Rollbrook – Game Center i App Store Connect via API (rapporten s7). Kopia av mobilfabrikens app/tools/asc-gamecenter.mjs
// med prestationer till. Spelets sida: js/gamecenter.js (samma id), pluginen app/plugins/game-center.
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut.
//   node tools/asc-gamecenter.mjs lista          vad som finns
//   node tools/asc-gamecenter.mjs allt           skapa det som saknas (förmågan, Game Center, topplistor, prestationer, språk, bilder)
//   node tools/asc-gamecenter.mjs nya-bilder     byt bilderna på utgivna prestationer (ny version), sedan skicka <id>
//   node tools/asc-gamecenter.mjs koll           varje prestationsbild måste vara COMPLETE (AWAITING_UPLOAD ger 409 i inskicket)
//   node tools/asc-gamecenter.mjs version <v>    koppla Game Center till appversionen <v> (inför inskicket av bygget)
//   node tools/asc-gamecenter.mjs skicka [<id>]  topplistornas och prestationernas versioner i ett inskick (eller bara läget)
import fs from 'fs';
import crypto from 'crypto';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6849536313', BUNDLE = 'io.eightbitcat.rollbrook';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, path, body, forsok = 0) {
  const r = await fetch(path.startsWith('http') ? path : API + path, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  // nyckeln delas med andra sessioner: vid 429 väntar vi (30 s, 60 s …) och försöker igen, högst 8 gånger
  if (r.status === 429 && forsok < 8) { console.log(`  (Apple: för många anrop – väntar ${30 * (forsok + 1)} s)`); await new Promise((ok) => setTimeout(ok, 30_000 * (forsok + 1))); return call(method, path, body, forsok + 1); }
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
  if (!r.ok) { const e = new Error(`${method} ${path} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
  return j;
}
async function alla(path) { const out = []; let next = path; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (p) => p.catch((e) => { if (e.status === 404) return null; throw e; });
const rel = (type, id) => ({ data: { type, id } });

const P0 = BUNDLE + '.';
const SPRAK = ['en-US', 'sv', 'de-DE', 'fr-FR', 'es-ES', 'it', 'pt-BR', 'nl-NL', 'da', 'no', 'fi', 'pl', 'tr', 'id', 'ms'];
const L = (...t) => Object.fromEntries(SPRAK.map((s, i) => [s, t[i]]));
// topplistor: namn ≤ 32 tecken. Veckans lista nollas varje måndag (återkommande topplista).
const LISTOR = [
  { id: P0 + 'topp.vecka', ref: 'Veckans dagliga bana', format: 'INTEGER', sort: 'DESC', vecka: true, namn: L(
    'Daily level this week', 'Veckans dagliga bana', 'Tageslevel dieser Woche', 'Niveau du jour – semaine', 'Nivel diario de la semana', 'Livello del giorno – settimana',
    'Fase diária da semana', 'Dagelijks level deze week', 'Ugens daglige bane', 'Ukens daglige bane', 'Viikon päivän rata', 'Poziom dnia – tydzień',
    'Haftanın günlük bölümü', 'Level harian minggu ini', 'Tahap harian minggu ini') },
  { id: P0 + 'topp.stjarnor', ref: 'Stjärnor totalt', format: 'INTEGER', sort: 'DESC', namn: L(
    'Stars', 'Stjärnor', 'Sterne', 'Étoiles', 'Estrellas', 'Stelle', 'Estrelas', 'Sterren', 'Stjerner', 'Stjerner', 'Tähdet', 'Gwiazdki', 'Yıldızlar', 'Bintang', 'Bintang') },
];
// prestationer: namn ≤ 30 tecken? (Apple: 255), beskrivningar ≤ 200 tecken. Bilden: app/store/gamecenter/<bild>.png (1024×1024).
const PRESTATIONER = [
  { id: P0 + 'pr.hjulhuset', ref: 'Hjulhuset med tre stjärnor', poang: 25, bild: 'hjulhuset',
    namn: L('Three stars in the Wheel House', 'Tre stjärnor i Hjulhuset', 'Drei Sterne im Radhaus', 'Trois étoiles au Moulin', 'Tres estrellas en la Casa', 'Tre stelle nella Casa', 'Três estrelas na Casa', 'Drie sterren in het Wielhuis', 'Tre stjerner i Hjulhuset', 'Tre stjerner i Hjulhuset', 'Kolme tähteä Ratastalossa', 'Trzy gwiazdki w Domu Koła', 'Çark Evi’nde üç yıldız', 'Tiga bintang di Rumah Roda', 'Tiga bintang di Rumah Roda'),
    fore: L('Get three stars on every level in The Wheel House.', 'Ta tre stjärnor på varje bana i Hjulhuset.', 'Hol drei Sterne in jedem Level im Radhaus.', 'Obtiens trois étoiles à chaque niveau du premier étage.', 'Consigue tres estrellas en cada nivel de la primera planta.', 'Ottieni tre stelle in ogni livello del primo piano.', 'Ganhe três estrelas em cada fase do primeiro andar.', 'Haal drie sterren op elk level in het Wielhuis.', 'Få tre stjerner på hver bane i Hjulhuset.', 'Få tre stjerner på hver bane i Hjulhuset.', 'Saa kolme tähteä jokaiselta Ratastalon radalta.', 'Zdobądź trzy gwiazdki na każdym poziomie pierwszego piętra.', 'Birinci kattaki her bölümde üç yıldız al.', 'Dapatkan tiga bintang di setiap level lantai pertama.', 'Dapatkan tiga bintang di setiap tahap tingkat pertama.'),
    efter: L('Every Wheel House level with three stars.', 'Alla banor i Hjulhuset med tre stjärnor.', 'Jedes Level im Radhaus mit drei Sternen.', 'Tous les niveaux du premier étage avec trois étoiles.', 'Todos los niveles de la primera planta con tres estrellas.', 'Tutti i livelli del primo piano con tre stelle.', 'Todas as fases do primeiro andar com três estrelas.', 'Elk level in het Wielhuis met drie sterren.', 'Alle baner i Hjulhuset med tre stjerner.', 'Alle baner i Hjulhuset med tre stjerner.', 'Kaikki Ratastalon radat kolmella tähdellä.', 'Wszystkie poziomy pierwszego piętra z trzema gwiazdkami.', 'Birinci kattaki tüm bölümler üç yıldızlı.', 'Semua level lantai pertama dengan tiga bintang.', 'Semua tahap tingkat pertama dengan tiga bintang.') },
  { id: P0 + 'pr.dagens10', ref: '10 dagliga banor', poang: 25, bild: 'dagens10',
    namn: L('Ten daily levels', 'Tio dagliga banor', 'Zehn Tageslevel', 'Dix niveaux du jour', 'Diez niveles diarios', 'Dieci livelli del giorno', 'Dez fases diárias', 'Tien dagelijkse levels', 'Ti daglige baner', 'Ti daglige baner', 'Kymmenen päivän rataa', 'Dziesięć poziomów dnia', 'On günlük bölüm', 'Sepuluh level harian', 'Sepuluh tahap harian'),
    fore: L('Solve ten daily levels.', 'Lös tio dagliga banor.', 'Löse zehn Tageslevel.', 'Résous dix niveaux du jour.', 'Resuelve diez niveles diarios.', 'Risolvi dieci livelli del giorno.', 'Resolva dez fases diárias.', 'Los tien dagelijkse levels op.', 'Løs ti daglige baner.', 'Løs ti daglige baner.', 'Ratkaise kymmenen päivän rataa.', 'Rozwiąż dziesięć poziomów dnia.', 'On günlük bölüm çöz.', 'Selesaikan sepuluh level harian.', 'Selesaikan sepuluh tahap harian.'),
    efter: L('You solved ten daily levels.', 'Du har löst tio dagliga banor.', 'Du hast zehn Tageslevel gelöst.', 'Tu as résolu dix niveaux du jour.', 'Has resuelto diez niveles diarios.', 'Hai risolto dieci livelli del giorno.', 'Você resolveu dez fases diárias.', 'Je hebt tien dagelijkse levels opgelost.', 'Du har løst ti daglige baner.', 'Du har løst ti daglige baner.', 'Ratkaisit kymmenen päivän rataa.', 'Rozwiązano dziesięć poziomów dnia.', 'On günlük bölüm çözdün.', 'Kamu menyelesaikan sepuluh level harian.', 'Anda menyelesaikan sepuluh tahap harian.') },
  { id: P0 + 'pr.mastare10', ref: '10 mästarstjärnor', poang: 25, bild: 'mastare10',
    namn: L('Ten master stars', 'Tio mästarstjärnor', 'Zehn Meistersterne', 'Dix étoiles de maître', 'Diez estrellas maestras', 'Dieci stelle maestre', 'Dez estrelas de mestre', 'Tien meestersterren', 'Ti mesterstjerner', 'Ti mesterstjerner', 'Kymmenen mestaritähteä', 'Dziesięć gwiazd mistrza', 'On usta yıldızı', 'Sepuluh bintang master', 'Sepuluh bintang pakar'),
    fore: L('Earn ten master stars by solving levels with one part fewer than the goal.', 'Ta tio mästarstjärnor genom att lösa banor med en del färre än målet.', 'Hol zehn Meistersterne, indem du Level mit einem Teil weniger als das Ziel löst.', 'Gagne dix étoiles de maître en résolvant des niveaux avec une pièce de moins que l’objectif.', 'Gana diez estrellas maestras resolviendo niveles con una pieza menos que la meta.', 'Ottieni dieci stelle maestre risolvendo livelli con un pezzo in meno dell’obiettivo.', 'Ganhe dez estrelas de mestre resolvendo fases com uma peça a menos que a meta.', 'Verdien tien meestersterren door levels op te lossen met één onderdeel minder dan het doel.', 'Få ti mesterstjerner ved at løse baner med én del mindre end målet.', 'Få ti mesterstjerner ved å løse baner med én del færre enn målet.', 'Ansaitse kymmenen mestaritähteä ratkaisemalla ratoja yhdellä osalla tavoitetta vähemmän.', 'Zdobądź dziesięć gwiazd mistrza, rozwiązując poziomy o jedną część mniej niż cel.', 'Hedeften bir parça eksikle bölüm çözerek on usta yıldızı kazan.', 'Dapatkan sepuluh bintang master dengan menyelesaikan level memakai satu bagian lebih sedikit dari target.', 'Dapatkan sepuluh bintang pakar dengan menyelesaikan tahap menggunakan satu bahagian kurang daripada sasaran.'),
    efter: L('Ten master stars earned.', 'Tio mästarstjärnor tagna.', 'Zehn Meistersterne geholt.', 'Dix étoiles de maître gagnées.', 'Diez estrellas maestras conseguidas.', 'Dieci stelle maestre ottenute.', 'Dez estrelas de mestre conquistadas.', 'Tien meestersterren verdiend.', 'Ti mesterstjerner opnået.', 'Ti mesterstjerner oppnådd.', 'Kymmenen mestaritähteä ansaittu.', 'Zdobyto dziesięć gwiazd mistrza.', 'On usta yıldızı kazanıldı.', 'Sepuluh bintang master didapat.', 'Sepuluh bintang pakar diperoleh.') },
  { id: P0 + 'pr.helakvarnen', ref: 'Hela kvarnen klar', poang: 50, bild: 'helakvarnen',
    namn: L('The whole mill', 'Hela kvarnen', 'Die ganze Mühle', 'Tout le moulin', 'Todo el molino', 'Tutto il mulino', 'O moinho inteiro', 'De hele molen', 'Hele møllen', 'Hele mølla', 'Koko mylly', 'Cały młyn', 'Bütün değirmen', 'Seluruh penggilingan', 'Seluruh kilang'),
    fore: L('Solve all 90 levels on the six floors of the mill.', 'Lös alla 90 banor på kvarnens sex våningar.', 'Löse alle 90 Level auf den sechs Etagen der Mühle.', 'Résous les 90 niveaux des six étages du moulin.', 'Resuelve los 90 niveles de las seis plantas del molino.', 'Risolvi tutti i 90 livelli dei sei piani del mulino.', 'Resolva as 90 fases dos seis andares do moinho.', 'Los alle 90 levels op de zes verdiepingen van de molen op.', 'Løs alle 90 baner på møllens seks etager.', 'Løs alle 90 baner i møllas seks etasjer.', 'Ratkaise kaikki 90 rataa myllyn kuudessa kerroksessa.', 'Rozwiąż wszystkie 90 poziomów na sześciu piętrach młyna.', 'Değirmenin altı katındaki 90 bölümün hepsini çöz.', 'Selesaikan semua 90 level di enam lantai penggilingan.', 'Selesaikan kesemua 90 tahap di enam tingkat kilang.'),
    efter: L('All six floors are running again!', 'Alla sex våningar går igen!', 'Alle sechs Etagen laufen wieder!', 'Les six étages tournent à nouveau !', '¡Las seis plantas funcionan otra vez!', 'Tutti e sei i piani funzionano di nuovo!', 'Os seis andares funcionam de novo!', 'Alle zes verdiepingen draaien weer!', 'Alle seks etager kører igen!', 'Alle seks etasjer går igjen!', 'Kaikki kuusi kerrosta pyörivät taas!', 'Wszystkie sześć pięter znów działa!', 'Altı katın hepsi yeniden çalışıyor!', 'Keenam lantai berjalan lagi!', 'Keenam-enam tingkat berjalan semula!') },
];

async function detalj() { return (await tyst404(call('GET', `/v1/apps/${APP}/gameCenterDetail`)))?.data || null; }
async function formagan(skapa) {
  const bid = (await call('GET', `/v1/bundleIds?filter[identifier]=${BUNDLE}&limit=5`)).data.find((b) => b.attributes.identifier === BUNDLE);
  if (!bid) throw new Error('hittade inte App ID ' + BUNDLE);
  const caps = await alla(`/v1/bundleIds/${bid.id}/bundleIdCapabilities`);
  const har = caps.some((c) => c.attributes.capabilityType === 'GAME_CENTER');
  console.log(`App ID ${BUNDLE}: GAME_CENTER ${har ? 'finns' : 'saknas'}`);
  if (!har && skapa) { await call('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: 'GAME_CENTER' }, relationships: { bundleId: rel('bundleIds', bid.id) } } }); console.log('  + GAME_CENTER på App ID:t (profilen görs om vid nästa bygge)'); }
}
// nästa måndag 00:00 UTC (veckans lista börjar där)
function mandag() { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().replace('.000Z', 'Z'); }

async function laddaUpp(typ, relNamn, relTyp, relId, fil) {
  const data = fs.readFileSync(fil);
  const res = (await call('POST', `/v1/${typ}`, { data: { type: typ, attributes: { fileSize: data.length, fileName: fil.split('/').pop() }, relationships: { [relNamn]: rel(relTyp, relId) } } })).data;
  for (const op of res.attributes.uploadOperations || []) {
    const del = data.subarray(op.offset, op.offset + op.length);
    const r = await fetch(op.url, { method: op.method, headers: Object.fromEntries((op.requestHeaders || []).map((h) => [h.name, h.value])), body: del });
    if (!r.ok) throw new Error(`uppladdning ${r.status}`);
  }
  await call('PATCH', `/v1/${typ}/${res.id}`, { data: { type: typ, id: res.id, attributes: { uploaded: true } } });
  return res.id;
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista' || cmd === 'allt') {
  const skapa = cmd === 'allt';
  await formagan(skapa);
  let gd = await detalj();
  if (!gd && skapa) { gd = (await call('POST', '/v1/gameCenterDetails', { data: { type: 'gameCenterDetails', relationships: { app: rel('apps', APP) } } })).data; console.log(`+ Game Center påslaget (${gd.id})`); }
  if (!gd) { console.log('Game Center är inte påslaget för appen'); process.exit(0); }
  // topplistorna
  const finns = await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterLeaderboards?limit=50`);
  for (const T of LISTOR) {
    let lb = finns.find((x) => x.attributes.vendorIdentifier === T.id);
    if (!lb && skapa) {
      const attr = { referenceName: T.ref, vendorIdentifier: T.id, defaultFormatter: T.format, submissionType: 'BEST_SCORE', scoreSortType: T.sort };
      if (T.vecka) Object.assign(attr, { recurrenceStartDate: mandag(), recurrenceDuration: 'P7D', recurrenceRule: 'FREQ=WEEKLY;INTERVAL=1' });
      try { lb = (await call('POST', '/v1/gameCenterLeaderboards', { data: { type: 'gameCenterLeaderboards', attributes: attr, relationships: { gameCenterDetail: rel('gameCenterDetails', gd.id) } } })).data; }
      catch (e) {
        if (!T.vecka) throw e;
        // Apple tog inte emot återkommande-fälten: en vanlig lista (spelet skickar ändå bästa poängen per vecka)
        console.log(`  ! återkommande lista gick inte (${e.message.slice(0, 160)}) – gör en vanlig`);
        delete attr.recurrenceStartDate; delete attr.recurrenceDuration; delete attr.recurrenceRule;
        lb = (await call('POST', '/v1/gameCenterLeaderboards', { data: { type: 'gameCenterLeaderboards', attributes: attr, relationships: { gameCenterDetail: rel('gameCenterDetails', gd.id) } } })).data;
      }
      console.log(`+ topplista ${T.id} (${lb.id})`);
    }
    if (!lb) { console.log(`- saknas: ${T.id}`); continue; }
    const loc = await alla(`/v1/gameCenterLeaderboards/${lb.id}/localizations?limit=50`);
    if (skapa) for (const [locale, name] of Object.entries(T.namn)) {
      if (loc.some((x) => x.attributes.locale === locale)) continue;
      try { await call('POST', '/v1/gameCenterLeaderboardLocalizations', { data: { type: 'gameCenterLeaderboardLocalizations', attributes: { locale, name }, relationships: { gameCenterLeaderboard: rel('gameCenterLeaderboards', lb.id) } } }); console.log(`  + ${locale}: ${name}`); }
      catch (e) { console.log(`  ✗ ${locale}: ${e.message.slice(0, 200)}`); }
    }
    const nu = skapa ? await alla(`/v1/gameCenterLeaderboards/${lb.id}/localizations?limit=50`) : loc;
    console.log(`${T.id}: ${lb.attributes.defaultFormatter} ${lb.attributes.scoreSortType}${lb.attributes.recurrenceDuration ? ' varje ' + lb.attributes.recurrenceDuration : ''} · ${nu.length} språk`);
  }
  // prestationerna (en bild per språk: samma bild)
  const pf = await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterAchievements?limit=50`);
  for (const A of PRESTATIONER) {
    let a = pf.find((x) => x.attributes.vendorIdentifier === A.id);
    if (!a && skapa) {
      a = (await call('POST', '/v1/gameCenterAchievements', { data: { type: 'gameCenterAchievements', attributes: { referenceName: A.ref, vendorIdentifier: A.id, points: A.poang, showBeforeEarned: true, repeatable: false }, relationships: { gameCenterDetail: rel('gameCenterDetails', gd.id) } } })).data;
      console.log(`+ prestation ${A.id} (${a.id})`);
    }
    if (!a) { console.log(`- saknas: ${A.id}`); continue; }
    const loc = await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`);
    if (skapa) for (const locale of SPRAK) {
      let l = loc.find((x) => x.attributes.locale === locale);
      try {
        if (!l) { l = (await call('POST', '/v1/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations', attributes: { locale, name: A.namn[locale], beforeEarnedDescription: A.fore[locale], afterEarnedDescription: A.efter[locale] }, relationships: { gameCenterAchievement: rel('gameCenterAchievements', a.id) } } })).data; console.log(`  + ${locale}: ${A.namn[locale]}`); }
        const bild = await tyst404(call('GET', `/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`));
        // en halvfärdig bild (uppladdad men inte bekräftad): bekräfta, annars ta bort och gör om
        if (bild?.data && bild.data.attributes.assetDeliveryState?.state !== 'COMPLETE') {
          try { await call('PATCH', `/v1/gameCenterAchievementImages/${bild.data.id}`, { data: { type: 'gameCenterAchievementImages', id: bild.data.id, attributes: { uploaded: true } } }); console.log(`    bild bekräftad (${locale})`); continue; }
          catch { await call('DELETE', `/v1/gameCenterAchievementImages/${bild.data.id}`); bild.data = null; }
        }
        if (!bild?.data) { await laddaUpp('gameCenterAchievementImages', 'gameCenterAchievementLocalization', 'gameCenterAchievementLocalizations', l.id, `app/store/gamecenter/${A.bild}.png`); console.log(`    bild ${A.bild}.png (${locale})`); }
      } catch (e) { console.log(`  ✗ ${locale}: ${e.message.slice(0, 220)}`); }
    }
    const nu = skapa ? await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`) : loc;
    console.log(`${A.id}: ${a.attributes.points} p · ${nu.length} språk`);
  }
}
if (cmd === 'version') {
  const v = process.argv[3]; if (!v) throw new Error('version <v>');
  const ver = (await call('GET', `/v1/apps/${APP}/appStoreVersions?filter[versionString]=${v}&filter[platform]=IOS&limit=5`)).data[0];
  if (!ver) throw new Error('ingen appversion ' + v);
  const har = await tyst404(call('GET', `/v1/appStoreVersions/${ver.id}/gameCenterAppVersion`));
  if (har?.data) console.log(`Game Center är redan kopplat till ${v} (${har.data.id})`);
  else { const r = await call('POST', '/v1/gameCenterAppVersions', { data: { type: 'gameCenterAppVersions', relationships: { appStoreVersion: rel('appStoreVersions', ver.id) } } }); console.log(`+ Game Center kopplat till ${v} (${r.data.id})`); }
  // gamla v1-«releaser» som inte är live stoppar inskicket med 409 (Smartphone Empire 1.4, 17 dec) – tas bort här
  const gd = await detalj();
  for (const [lista, rels, del] of [['gameCenterLeaderboards', 'releases', 'gameCenterLeaderboardReleases'], ['gameCenterAchievements', 'releases', 'gameCenterAchievementReleases']]) {
    for (const x of gd ? await alla(`/v1/gameCenterDetails/${gd.id}/${lista}?limit=50`) : []) {
      for (const r of (await tyst404(alla(`/v1/${lista}/${x.id}/${rels}`))) || []) {
        if (r.attributes.live) continue;
        await call('DELETE', `/v1/${del}/${r.id}`);
        console.log(`  - release borttagen (inte live): ${x.attributes.vendorIdentifier}`);
      }
    }
  }
}
// topplistornas och prestationernas versioner (v2) i ett inskick: `skicka <reviewSubmissionId>`, eller `skicka` för läget
if (cmd === 'skicka') {
  const sub = process.argv[3], gd = await detalj();
  for (const [lista, v2, vtyp, relNamn] of [['gameCenterLeaderboardsV2', 'gameCenterLeaderboards', 'gameCenterLeaderboardVersions', 'gameCenterLeaderboardVersion'], ['gameCenterAchievementsV2', 'gameCenterAchievements', 'gameCenterAchievementVersions', 'gameCenterAchievementVersion']]) {
    const xs = gd ? (await tyst404(alla(`/v1/gameCenterDetails/${gd.id}/${lista}?limit=200`))) || [] : [];
    for (const x of xs) {
      const vs = await alla(`/v2/${v2}/${x.id}/versions?limit=50`);
      const v = vs.sort((a, b) => (b.attributes.version || 0) - (a.attributes.version || 0))[0];
      console.log(`  ${x.attributes.vendorIdentifier}: version ${v?.attributes.version} ${v?.attributes.state}`);
      if (!sub || !v || !['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'].includes(v.attributes.state)) continue;
      try { await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', sub), [relNamn]: rel(vtyp, v.id) } } }); console.log('  + i inskicket'); }
      catch (e) { console.log(`  ! ${e.message.replace(/\s+/g, ' ').slice(0, 250)}`); }
    }
  }
}
if (cmd === 'koll') {
  const gd = await detalj(); let fel = 0, ok = 0;
  for (const a of gd ? await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterAchievements?limit=50`) : []) {
    // ett anrop per prestation: bilderna följer med (include), annars 60 anrop och 429 på den delade nyckeln
    const j = await call('GET', `/v1/gameCenterAchievements/${a.id}/localizations?limit=50&include=gameCenterAchievementImage`);
    const bilder = Object.fromEntries((j.included || []).map((x) => [x.id, x]));
    for (const l of j.data) {
      const bid = l.relationships?.gameCenterAchievementImage?.data?.id;
      const st = (bid && bilder[bid]?.attributes.assetDeliveryState?.state) || 'UTAN BILD';
      if (st === 'COMPLETE') ok++; else { fel++; console.log(`  ${a.attributes.vendorIdentifier} ${l.attributes.locale}: ${st}`); }
    }
  }
  console.log(`${ok} bilder COMPLETE, ${fel} inte klara`);
}
// byt prestationernas bilder (omritningen 22 dec): en utgiven version är låst, så en ny version skapas och får nya bilder.
// Går att köra om: bilder som redan har rätt storlek i den nya versionen hoppas över. Versionerna följer med `skicka <id>`.
if (cmd === 'nya-bilder') {
  const gd = await detalj(); let klara = 0, fel = 0;
  const REDIGERBAR = ['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'];
  for (const a of await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterAchievementsV2?limit=200`)) {
    const A = PRESTATIONER.find((p) => p.id === a.attributes.vendorIdentifier); if (!A) continue;
    let v = (await alla(`/v2/gameCenterAchievements/${a.id}/versions?limit=50`)).sort((x, y) => (y.attributes.version || 0) - (x.attributes.version || 0))[0];
    if (!REDIGERBAR.includes(v?.attributes.state)) {
      v = (await call('POST', '/v2/gameCenterAchievementVersions', { data: { type: 'gameCenterAchievementVersions', relationships: { achievement: rel('gameCenterAchievements', a.id) } } })).data;
      console.log(`+ ${A.id}: ny version ${v.attributes.version} (${v.attributes.state})`);
    }
    const fil = `app/store/gamecenter/${A.bild}.png`, data = fs.readFileSync(fil), lok = await alla(`/v2/gameCenterAchievementVersions/${v.id}/localizations?limit=50`);
    for (const locale of SPRAK) try {
      let l = lok.find((x) => x.attributes.locale === locale);
      if (!l) l = (await call('POST', '/v2/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations', attributes: { locale, name: A.namn[locale], beforeEarnedDescription: A.fore[locale], afterEarnedDescription: A.efter[locale] }, relationships: { version: rel('gameCenterAchievementVersions', v.id) } } })).data;
      const har = (await tyst404(call('GET', `/v2/gameCenterAchievementLocalizations/${l.id}/image`)))?.data;
      if (har && har.attributes.fileSize === data.length && har.attributes.assetDeliveryState?.state === 'COMPLETE') { klara++; continue; }
      if (har) await call('DELETE', `/v2/gameCenterAchievementImages/${har.id}`);
      const im = (await call('POST', '/v2/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName: `${A.bild}.png`, fileSize: data.length }, relationships: { localization: rel('gameCenterAchievementLocalizations', l.id) } } })).data;
      for (const op of im.attributes.uploadOperations || []) {
        const r = await fetch(op.url, { method: op.method, headers: Object.fromEntries((op.requestHeaders || []).map((h) => [h.name, h.value])), body: data.subarray(op.offset, op.offset + op.length) });
        if (!r.ok) throw new Error(`uppladdning ${r.status}`);
      }
      await call('PATCH', `/v2/gameCenterAchievementImages/${im.id}`, { data: { type: 'gameCenterAchievementImages', id: im.id, attributes: { uploaded: true } } });
      klara++; console.log(`  ✓ ${A.bild} ${locale}`);
    } catch (e) { fel++; console.log(`  ✗ ${A.bild} ${locale}: ${e.message.slice(0, 300)}`); }
  }
  console.log(`${klara} bilder på plats, ${fel} fel`); process.exitCode = fel ? 1 : 0;
}
