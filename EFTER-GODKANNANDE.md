# När Apple har godkänt 1.0 – i den här ordningen

Läget 19 dec kväll: 1.0 (bygge 2) WAITING_FOR_REVIEW, AFTER_APPROVAL. Dra aldrig tillbaka den.
Bygge 3 (1.0.1, Game Center + Dela) är VALID och i TestFlight. Rapportens förslag är byggda; de räknas som ute först här.

Kolla läget: `node app/tools/asc-app.mjs koll` (1.0 ska stå READY_FOR_SALE).

1. **Självuppdateringen 1.0.1** (allt utom s3/s7 når 1.0-spelarna direkt, s3/s7 visas inte utan pluginerna):
   `node tools/slapp.mjs 1.0.1 "Tre nya våningar, Verkstaden och dela banor"` → kolla version.json på rollbrook.8bitcat.io.
2. **Ny version i App Store Connect:**
   - `node app/tools/asc-app.mjs nyversion --version 1.0.1`
   - `node app/tools/asc-app.mjs version` (texterna: 90 banor, Nyheter på 15 språk)
   - `node app/tools/asc-app.mjs bilder --om` (rubrikbilderna ur `node tools/storebilder.mjs alla`; p4)
   - `node app/tools/asc-app.mjs bygge` (bygge 3)
3. **Game Center före inskicket** (annars 409 BUILD_INDICATES_GAME_CENTER_ENABLED):
   - `node tools/asc-gamecenter.mjs koll` → alla 60 bilder COMPLETE (annars `allt` igen)
   - `node tools/asc-gamecenter.mjs version 1.0.1`
4. **Inskick:** `node app/tools/asc-app.mjs skicka --forbered` → `INSKICK <id>` →
   `node tools/asc-gamecenter.mjs skicka <id>` → `node app/tools/asc-app.mjs skicka`.
5. **p6 Vårfloden i kvarnen:** In-App Event med `D:/GamesProjects/mobilfabriken/app/tools/asc-event.mjs` (kopiera, byt app-id),
   bilder med event-bilder.mjs i pixelstilen. Kräver att appen är ute.
6. Efter varje del som är ute: `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport rollbrook-marble-run-puzzle --klar <id>`,
   en rad i BESLUT.md och en klart.mjs-notis till Carl. s3, s7 och p4 räknas ute när 1.0.1 är godkänd.
