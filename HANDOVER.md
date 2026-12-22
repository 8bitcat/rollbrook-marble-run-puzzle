# HANDOVER – Rollbrook: Marble Run Puzzle (2026-12-22)

## Läget nu (22 dec)
- **1.0.1 (bygge 3) är ute:** READY_FOR_SALE, med Dela reprisen, Game Center (två topplistor, fyra prestationer), texterna på 15 språk och rubrikbilderna.
- **Händelsen Vårfloden i kvarnen** (6850120124) är APPROVED. Den syns från 22 dec och pågår 28 dec–18 jan.
- **Rapportens förslag:** 34/34 klara (framsteg).
- TestFlight: bygge 3 IN_BETA_TESTING, Carl INSTALLED.
- Ingen ny version väntar på inskick. Nästa steg är AI-ljudet (se Väntar nedan) som självuppdatering när Carl sagt ja.
- Inget arbete pågår. Inga vakter, loopar eller bakgrundsjobb körs.

---
Äldre läge (21 dec):

## Läget nu
- **1.0 (bygge 2) är ute:** READY_FOR_SALE sedan 21 dec.
- **1.0.1 (bygge 3) är inskickat** till App Review 21 dec: reviewSubmission a46f436c-64c1-44a8-bc38-f0bce9f5cc5a, WAITING_FOR_REVIEW, AFTER_APPROVAL. I samma inskick ligger:
  - versionen med texter på 15 språk och rubrikbilderna (p4),
  - Game Center: två topplistor och fyra prestationer (s7),
  - händelsen «Vårfloden i kvarnen» (p6), 6850120124, WAITING_FOR_REVIEW.
- **Självuppdateringar ute:** 1.0.1 (våningarna 4–6, Verkstaden m.m.) och 1.0.2 (länken rollbrook://dagens öppnar dagens bana).
- **Rapportens förslag:** 30/34 klara. s3, s7, p4 och p6 är markerade `--vantar` i framsteg, eftersom de bara väntar på Apples godkännande av inskicket.
- Inget arbete pågår. Inga vakter, loopar, bakgrundsskal eller köjobb körs i den här sessionen.
- **Repo:** 8bitcat/rollbrook-marble-run-puzzle (main). Pusha med `bash tools/push.sh`, som använder 8bitcat-token utan att byta gh-konto. Vanlig `git push` ger 403 eftersom gh står på carlpalsson.

## Klart 21 dec
- Självuppdateringen 1.0.1. `tools/regress.mjs` ✓: alla 90 banor och 60 dagens klaras med sina lösningar.
- 1.0.1 i ASC:
  - `nyversion`, `version`, `bilder --om` (45 ✓) och `bygge` (bygge 3).
  - Game Center: `koll` gav 60 COMPLETE, och sedan körde jag `version 1.0.1`.
- p6-händelsen:
  - `app/tools/asc-event.mjs` (skapa / bilder / skicka [--forbered]) och `tools/event-bilder.mjs`. Bilderna ligger i `app/store/event/varfloden/<språk>/`.
  - Tider: syns 22 dec, pågår 28 dec–18 jan, alla länder utom Kina.
- Djuplänken i `js/main.js`, ute som 1.0.2.

## Väntar
- **Apple:** granskningen av 1.0.1 med Game Center och händelsen.
- **AI-ljudet** (job-000311, fristående i GPU-kön):
  - 4 låtar och 24 ljud finns i `D:\GamesProjects\ai-ljud\ut-rb\spel\{music,sfx}`.
  - Det går in i spelet först när Carl sagt ja på ljudsidan. Då läggs filerna i `audio\` och släpps som självuppdatering. Sidan får inte delas.

## Nästa steg när jag väcks
- **Apple har godkänt 1.0.1 och händelsen:**
  1. `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport rollbrook-marble-run-puzzle --klar s3,s7,p4,p6`.
  2. En rad i BESLUT.md.
  3. En klart.mjs-notis per del (s3 delning, s7 Game Center, p4 bilderna, p6 händelsen).
  4. Kolla `asc-testflight.mjs --bundle io.eightbitcat.rollbrook` och att `asc-event.mjs lage` står som APPROVED.
- **Apple har avvisat något:** läs avslaget i ASC och rätta det. Skicka sedan in igen med `asc-app.mjs skicka --forbered`, `asc-gamecenter.mjs skicka <id>`, `asc-event.mjs skicka varfloden --forbered` och `asc-app.mjs skicka`.
  - Avvisas bara händelsen: rätta den med `asc-event.mjs skapa`/`bilder` och skicka den ensam med `asc-event.mjs skicka varfloden`.

## Öppna frågor
- Inga till Carl. AI-ljudet väntar på hans ja på ljudsidan.

## Bevis
- BESLUT.md: raderna 21 dec.
- Bildloggen `bilder-1.0.1.log` (ignoreras av git).
- `node app/tools/asc-app.mjs koll`: 1.0 READY_FOR_SALE, 1.0.1 WAITING_FOR_REVIEW med bygge 3.
- `node app/tools/asc-event.mjs lage`: 15 språk och 30 bilder.
- version.json på 8bitcat.github.io/rollbrook-marble-run-puzzle säger 1.0.2.
