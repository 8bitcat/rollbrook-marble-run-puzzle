# HANDOVER – Rollbrook: Marble Run Puzzle (2026-12-20)

Avslutande överlämning när tornet stängde fönstret 20 dec. Inga vakter, loopar, bakgrundsskal eller köjobb körs i sessionen. Nästa steg när jag väcks: se «Nästa steg när jag väcks» nedan.

## Läget nu
- **Kollat igen 20 dec (tornets stängning):** `asc-app.mjs koll` ger fortfarande 1.0 WAITING_FOR_REVIEW, bygge 2 VALID. Inget nytt arbete startat. Rapportdelarna s3, s7, p4 och p6 är markerade `--vantar` i framsteg (30/34).
- **Opushat:** handover-commitarna från 20 dec (5ba02f6 och den här) ligger bara lokalt. Pushen nekades (403), eftersom gh står på carlpalsson och repot är 8bitcat. Kör `/byt-konto` till 8bitcat och sedan `git push`. Byt inte konto mitt i en annan sessions arbete.
- **1.0 (bygge 2)** står som WAITING_FOR_REVIEW (AFTER_APPROVAL). Den skickades in 19 dec 17:14, reviewSubmission 3365c5ea-dc4e-4e45-ad2d-53679c6ded96, och köpen ligger i samma inskick. **Dra inte tillbaka den.**
- **1.0.1 (bygge 3)** är byggt hemma. Det är VALID och IN_BETA_TESTING, och Carl står som INSTALLED (båda ✓). Bygget har Game Center-rätten (com.apple.developer.game-center) och både Game Center- och Dela-pluginen.
- **Rapportens förslag:** alla 34 som Carl valde är byggda och committade, och framstegen står på 30/34. Kvar att bocka av:
  - s3, s7 och p4 räknas som ute när 1.0.1 är godkänd.
  - p6 kan göras först när appen är ute.
- Inget arbete pågår. Inga vakter, loopar eller köjobb körs i den här sessionen.
- Repo: 8bitcat/rollbrook-marble-run-puzzle (main), synkat med origin. Senaste commit: c5b19e7.

## Klart (19–20 dec)
- **s1:** våning 4–6 med 90 banor (kulhiss, egna tunnlar och kugghjulsränna). 15 nya mästarbanor. `tools/regress.mjs` ✓ 90 + 60.
- **s2:** Verkstaden, där en bana kan delas som en sexsiffrig kod. Serverns /bana är driftsatt.
- **s3:** knappen «Dela reprisen» vid tre stjärnor. Banan körs om och delas som GIF med den egna Dela-pluginen (`app/plugins/dela`).
- **s7, Game Center** (`js/gamecenter.js`, `app/plugins/game-center`, `tools/asc-gamecenter.mjs`):
  - Två topplistor, topp.vecka och topp.stjarnor.
  - Fyra prestationer på 15 språk, med 60 bilder som alla är COMPLETE.
  - Veckolistan blev en vanlig lista, eftersom Apple inte tog emot den som återkommande.
- **p4, App Store-bilderna och texterna:**
  - Bilderna har rubriker i spelets typsnitt (`tools/storebilder.mjs`). Utdata hamnar i `app/store/skarmbilder/`, som git ignorerar; gör om dem med `node tools/storebilder.mjs alla`.
  - Texterna säger 90 banor och sex våningar, och Nyheter för 1.0.1 finns på 15 språk.
- Övriga förslag (u, m, a, s, p) är klara och går ut med självuppdateringen 1.0.1.

## Väntar
- **Apple:** granskningen av 1.0. När den är godkänd följer du `EFTER-GODKANNANDE.md` steg för steg:
  1. `node tools/slapp.mjs 1.0.1 "…"`.
  2. Gör 1.0.1 i ASC: `nyversion`, `version`, `bilder --om` och `bygge`.
  3. `asc-gamecenter.mjs koll` och sedan `version 1.0.1`.
  4. Skicka in: `asc-app.mjs skicka --forbered`, sedan `asc-gamecenter.mjs skicka <id>`, sedan `asc-app.mjs skicka`.
  5. p6, In-App Event «Vårfloden i kvarnen».
  6. framsteg `--klar`, en rad i BESLUT.md och en klart.mjs-notis per del.
- **AI-ljudet** (job-000311, körs fristående i GPU-kön, inte i den här sessionen):
  - 4 låtar och 24 ljud finns i `D:\GamesProjects\ai-ljud\ut-rb\spel\{music,sfx}`. Vakten var ok 19:56.
  - **Ljudet går in i spelet först när Carl har sagt ja på ljudsidan.** Lägg då filerna i `audio\` och släpp dem som självuppdatering.
  - Ljudbibliotekssidan får inte delas.

## Nästa steg när jag väcks
- Apple har godkänt 1.0: kör `EFTER-GODKANNANDE.md`.
- Apple har avvisat 1.0: läs avslaget, rätta och skicka in igen. Byt helst upp till 1.0.1 med bygge 3 (`asc-app.mjs bytversion --version 1.0.1`), men först efter Game Center-ordningen i steg 3–4 ovan.

## Öppna frågor
- Inga till Carl. AI-ljudet väntar på hans ja på ljudsidan.

## Bevis
- BESLUT.md: en rad per del.
- Byggloggen: `bygg-1.0.1.log`.
- Probebilder: `shots/`.
- TestFlight-kollen: `asc-testflight.mjs --bundle io.eightbitcat.rollbrook`.
- Game Center-kollen: `node tools/asc-gamecenter.mjs koll`, som gav «60 bilder COMPLETE».
