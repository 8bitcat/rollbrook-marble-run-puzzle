# HANDOVER – Rollbrook: Marble Run Puzzle (2026-12-19 kväll)

## Läget nu
**1.0 (2) är inskickad till App Review** 19 dec 17:14 och står som WAITING_FOR_REVIEW. Den går ut när Apple har godkänt den (AFTER_APPROVAL).
- reviewSubmission: 3365c5ea-dc4e-4e45-ad2d-53679c6ded96.
- I samma inskick: köpen hela $9.99, guld $19.99, nyckel $4.99, lada $1.99 och pase $0.99.
- App: Apple ID 6849536313, bundle-id io.eightbitcat.rollbrook. Repo: 8bitcat/rollbrook-marble-run-puzzle (main). Server: rollbrook.8bitcat.io.
- I konceptfilen står `fas` på «inskickad».

## Klart
- Spelet: 45 banor på 3 våningar, 60 dagliga banor, guiden med Bram, 15 språk, notiser, vänner och topplista, stats8, betygsfrågan, Fler spel och köpen.
- Grafiken följer Drömgården-stilen. Stilkoll gjord 19 dec: rutorna är varmt ritpapper och kvarnen har sel-out.
- Likhetskoll: 26 % mot Burrowbright.
- ASC är helt ifyllt: texter, 270 skärmbilder, App Privacy, 4+, pris, länder utan Kina och serveraviseringar V2.
- Bygge 2 ligger i TestFlight (IN_BETA_TESTING).

## Väntar
- **Apple:** granskningen.
- **Carl, TestFlight:** han står som INVITED, och inbjudan är skickad igen. Han behöver trycka View in TestFlight i mejlet.
- **GPU-kön, AI-ljudet:** job-000311 (gpu:82) kör `D:\GamesProjects\ai-ljud\rb_kedja.sh` via `rb_start.cmd`.
  - Innehåll: 4 låtar (kvarn, bygga, loftet, stenen) och 24 ljud. Utfilerna hamnar i `ai-ljud\ut-rb\spel\{music,sfx}\*.m4a`.
  - Loggar: `tools\rb-ljud.log` och `ai-ljud\ut-rb-*.log` (vakten: `ut-rb-vakt.log`).
  - **Ljudet går inte in i spelet förrän Carl har sagt ja på ljudsidan.** Lägg då filerna i `audio\` och släpp dem som självuppdatering.
  - När kedjan är klar: lägg in en post i ljudbiblioteket med `spel: "rollbrook-marble-run-puzzle"`, och skicka sökvägarna till App Store-läget.
- **Apprapporten:** den görs till `kontrolltorn\app\rapporter\rollbrook-marble-run-puzzle\`. När den är klar skickas tornlänken till App Store-läget och med klart.mjs.

## Nästa steg
1. Efter godkännandet släpps rapportens förslag och buggrättningarna som självuppdatering (version.json på Pages, `slapp.mjs` finns inte än; appupdate tål 404).
2. Våning 4–6 och expansionen (E1–E6) kommer i nästa version.

## Bevis
Se KÖRLOGG.md och BESLUT.md.
