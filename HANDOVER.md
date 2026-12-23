# HANDOVER – Rollbrook: Marble Run Puzzle (2026-12-22 kväll)

## Läget nu
- **App Store: 1.0.3 (bygge 4) väntar på granskning** sedan 22 dec 19:04.
  - Inskick 632e388f-0719-4e46-ae45-8763fc824b92, AFTER_APPROVAL, 174 länder, Kina av.
  - Med: ny appikon, startbild, App Store-bilder på 15 språk och fyra nya Game Center-märken (version 2).
  - Spelkoden i bygget är 1.0.4.
- **Ute i App Store nu:** 1.0.1 (bygge 3) med självuppdatering 1.0.4.
- **TestFlight:** bygge 4 är IN_BETA_TESTING och Carl står som INSTALLED.
- **Omritningen är klar** och avbockad i framsteg. Före och efter: https://kingensdator.taildec823.ts.net/rapport/rollbrook-marble-run-puzzle-omritning/
- **Händelsen «Vårfloden i kvarnen»** (6850120124) är APPROVED och pågår 28 dec–18 jan.
- **Rapportens förslag:** 34/34 klara.
- **Byggkön:** inget jobb väntar. job-000414 blev bygget. job-000416 var en dubblett som jag avbröt själv (CANCELLED) och kräver inget.
- Inget arbete pågår, och inga bakgrundsjobb körs.

## Balansen (23 dec, grenen balans, ej släppt)
- `node krav.mjs rollbrook` i C:/GamesProjects/balansagenten svarar I BALANS. Besluten står i BESLUT.md 2026-12-23.
- 135 banor på nio våningar. Kvarnen visar sex våningar åt gången (VISADE_VANINGAR i data.js).
- Ändras banor, fysik eller BRAM: kör `node adaptrar/rollbrook-spelare.mjs --kopia rollbrook-balans`, sedan `node agent.mjs rollbrook --fron 3` och kravet igen.
- Släpps som 1.0.5 när 1.0.3 är godkänd av Apple. `tools/prov.mjs` och `tools/kop-prov.mjs` hör till ett annat spel och fungerar inte här.

## Väntar
- **Apples svar på 1.0.3.**
- **Carls ja till AI-ljudet** (job-000311): 4 låtar och 24 ljud i `D:\GamesProjects\ai-ljud\ut-rb\spel\{music,sfx}`. Ljudsidan får inte delas.

## Medan 1.0.3 granskas
- Släpp ingen självuppdatering och rör inte inskicket.
- Nya ändringar byggs till TestFlight som 1.0.3 bygge 5.

## Nästa steg när jag väcks
- **1.0.3 godkänd:** kolla med `node app/tools/asc-app.mjs koll` och skriv en rad i BESLUT.md. Släpp sedan det som väntar som självuppdatering 1.0.5.
- **1.0.3 avslagen:** läs skälet, rätta och skicka in igen. Skriv raden i `D:\GamesProjects\APPLE-FEL.md`.
- **Ja till AI-ljudet:** lägg filerna i `audio\` och koppla in dem. Kör proven nedan och släpp enligt läget ovan.

## Kommandon
- Pusha: `bash tools/push.sh` (8bitcat-token, vanlig `git push` ger 403).
- Självuppdatering: `node tools/slapp.mjs 1.0.5 "<titel>"` från main.
- Prov: `node tools/regress.mjs` (135 + 60 banor), `node tools/spelprov.mjs` (riktiga drag), `node tools/i18n.mjs koll`, `node tools/utan-nat.mjs`.
- Bilder: `tools/omritning.mjs`, `tools/storebilder.mjs alla`, `tools/ikon.mjs`, `tools/gc-bilder.mjs` (ikon och märken ritas i `tools/markbilder.js`).
- Bygge via kön: `jobb.mjs ny --ko bygg …`, sedan `jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/rollbrook-marble-run-puzzle/ios-linux/kor-bygg.sh <version>`.
  - **Sätt `export MSYS_NO_PATHCONV=1` först i Git Bash.** Annars skrivs sökvägen om och bygget startar aldrig.
  - Misslyckas jobbet ställs det tillbaka i kön av sig självt. Kör om samma jobb, skapa inget nytt.
- Inskick: `asc-app.mjs nyversion`, `version`, `bilder --om` (går att köra om), `bygge`, `skicka --forbered`, `tools/asc-gamecenter.mjs skicka <id>`, `asc-app.mjs skicka`.
  - Apples anropstak delas av alla sessioner (429). Kör därför uppladdningarna i bakgrunden med lång tidsgräns.

## Öppna frågor
- Inga till Carl, utöver hans ja till AI-ljudet.
