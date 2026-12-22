# HANDOVER – Rollbrook: Marble Run Puzzle (2026-12-22)

## Läget nu
- **1.0.3 (bygge 4) väntar på granskning** sedan 22 dec 19:04: inskick 632e388f-0719-4e46-ae45-8763fc824b92, AFTER_APPROVAL, Kina av. Med: ny appikon, startbild, App Store-bilder på 15 språk och fyra nya Game Center-märken (version 2). Spelkoden i bygget är 1.0.4.
  - Medan den väntar: ingen självuppdatering. Nya ändringar byggs till TestFlight som bygge 5.
- **Självuppdatering 1.0.4 ute 22 dec:** större tryckytor.
- **1.0.1 (bygge 3) är ute:** READY_FOR_SALE sedan 22 dec. Med i versionen:
  - Dela reprisen (s3).
  - Game Center: två topplistor och fyra prestationer (s7).
  - Texterna på 15 språk och rubrikbilderna (p4).
- **Händelsen «Vårfloden i kvarnen»** (6850120124, p6) är APPROVED. Den syns från 22 dec och pågår 28 dec–18 jan.
- **1.0.3 ute som självuppdatering 22 dec: hela spelet omritat** (OMRITNING.md). Före och efter: https://kingensdator.taildec823.ts.net/rapport/rollbrook-marble-run-puzzle-omritning/
  - Bilder: `node tools/omritning.mjs efter`. Prov med riktiga drag: `node tools/spelprov.mjs`.
- **Tidigare självuppdateringar:** 1.0.1 (våningarna 4–6, Verkstaden m.m.) och 1.0.2 (länken rollbrook://dagens).
- **Rapportens förslag:** 34/34 klara i framsteg.
- **TestFlight:** bygge 3 är IN_BETA_TESTING och Carl står som INSTALLED.
- Inget arbete pågår. Inga vakter, loopar, bakgrundsskal eller köjobb körs i den här sessionen.
- **Repo:** 8bitcat/rollbrook-marble-run-puzzle (main), pushat.
  - Pusha med `bash tools/push.sh`, som använder 8bitcat-token. Vanlig `git push` ger 403 eftersom gh står på carlpalsson.

## Klart 22 dec
- Kollat att 1.0.1 är READY_FOR_SALE och att händelsen är APPROVED:
  - `asc-app.mjs koll`
  - `asc-event.mjs lage`
- `tools/asc-gamecenter.mjs koll`: 60 bilder COMPLETE.
- `framsteg.mjs --klar s3,s7,p4,p6` gav 34/34.
- Fyra klart.mjs-notiser är skickade (dela, Game Center, bilderna, händelsen).
- En rad i BESLUT.md.

## Väntar
- **AI-ljudet** (job-000311, klart i GPU-kön, inget körs):
  - 4 låtar och 24 ljud finns i `D:\GamesProjects\ai-ljud\ut-rb\spel\{music,sfx}`.
  - Det väntar på Carls ja på ljudsidan. Sidan får inte delas.
- Apples svar på 1.0.3.

## Nästa steg när jag väcks
- **Carl har sagt ja till AI-ljudet:**
  1. Lägg filerna i `audio\` och koppla in dem.
  2. Kör `node tools/regress.mjs`.
  3. Släpp som självuppdatering (nästa version 1.0.3) och skicka en klart.mjs-notis (`--typ ljud`).
- **Tornet säger att Apples läge har ändrats** (t.ex. ett avslag på händelsen):
  - Läs läget med `asc-app.mjs koll` och `asc-event.mjs lage`.
  - Rätta och skicka in igen enligt appstore.md.
- **Nya förslag som kräver ett nytt bygge (1.0.2 i ASC):**
  - Bygg hemma med xtool (`ios-linux/bygg.sh`).
  - Skapa versionen med `asc-app.mjs nyversion`.
  - Skicka in med AFTER_APPROVAL.

## Öppna frågor
- Inga till Carl, utöver hans ja till AI-ljudet.

## Bevis
- BESLUT.md: raden 22 dec.
- `node app/tools/asc-app.mjs koll`: 1.0 och 1.0.1 READY_FOR_SALE, bygge 3 VALID.
- `node app/tools/asc-event.mjs lage`: 6850120124 APPROVED.
- `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.rollbrook`: bygge 3 IN_BETA_TESTING, Carl INSTALLED.
