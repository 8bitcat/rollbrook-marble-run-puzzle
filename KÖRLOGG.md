# Körlogg – Rollbrook: Marble Run Puzzle (bevis per del)

## 19 dec 2026
| Del | Bevis |
|---|---|
| Namnet reserverat | ASC Apple ID 6849536313, bundle-id io.eightbitcat.rollbrook (commit 61c71a7) |
| Fysik + banfabrik | Matter.js 0.20, steg 1/120 s; `tools/generera.mjs` gav alla 45 banor + 60 dagliga (commit 14026ea, 1b122f9) |
| Spelet | Spelbart från början till slut i Playwright utan konsolfel; banor på våning 2–3 (växlar, grindar, magneter, tunnlar) löses i webbläsarens fysik |
| 15 språk | `node tools/i18n.mjs koll` → ✓ för alla 13 översättningar (222 texter vardera) + sv/en (commit 296ea97) |
| Likhet (4.3) | `likhetskoll.py`: 33 % mot burrowbright → skarm.js + guide.js omskrivna → 26 % (ok), 0 % mot combhollow och tipsy-tug (commit b3454cb) |
| Servern | rollbrook.8bitcat.io (Worker + Durable Object) svarar 200; `server/test.mjs` → SERVERTEST GODKÄNT |
| App Store Connect | info (15 språk, 4+, Puzzle/Family), version, granskning, pris (gratis, 174 länder, inte Kina), App Privacy (6 rader, inget kopplat), serveraviseringar V2 → /asn |
| Köpen | `asc-iap.mjs allt`: hela 6849556616, nyckel 6849556882, pase 6849557222, guld, lada, alla READY_TO_SUBMIT med granskningsbild COMPLETE |
| Bygge | job-000309 (bygg:237), xtool hemma: 1.0 (1) VALID 14:16; inskickskoll 0 fel, 1 varning (iPad → iPad-bilder uppladdade) |
| TestFlight | `asc-testflight.mjs`: bygge 1 IN_BETA_TESTING ✓, Carl INVITED → inbjudan skickad igen |
| Utan nät (2.1a) | `tools/utan-nat.mjs`: första start utan nät → bana 1 + guiden, butiken öppnas, 0 fel |
| AI-ljud | `ai-ljud/rb_kedja.sh` (4 låtar ACE-Step + 24 ljud Stable Audio), torrkörning ok; GPU-kön job-000311 (gpu:82), startad med rb_start.cmd; utfil ai-ljud/ut-rb/spel/, går inte in i spelet förrän Carl sagt ja |
| Stilkoll | f826af0: rutor på ritpapper, kvarnen med sel-out/skuggsida, markskuggor; likhet 26 % / 4 %; `se.mjs` 440×956 utan fel |
| Bygge 2 | job-000314 (bygg:241): 1.0 (2) VALID, inskickskoll 0 fel; IN_BETA_TESTING |
| Bilder | `asc-app.mjs bilder --om`: 45 set, 270 bilder COMPLETE; köpbilden bytt på alla 5 köp (COMPLETE) |
| Inskick | `asc-app.mjs skicka` → reviewSubmission 3365c5ea-dc4e-4e45-ad2d-53679c6ded96 WAITING_FOR_REVIEW, version + 5 köp |
