# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

## 19 dec
- 2026-12-19 Förra väckningen (18 dec) nådde aldrig någon session, så bygget startar från noll i dag.
- 2026-12-19 Namnet «Rollbrook: Marble Run Puzzle» var ledigt och är reserverat: Apple ID 6849536313, bundle-id io.eightbitcat.rollbrook, App ID 4V87PR9BHD. App Privacy och DSA (traderAppOverride = false) satta. Codemagic-delen av ny-app.mjs togs bort i kopian (tools/ny-app.mjs), eftersom vi bygger hemma.
- 2026-12-19 Fysiken är Matter.js 0.20 med fast steg 1/120 s och kulor utan rotation (inertia Infinity), så att varje körning blir likadan. Banorna görs baklänges av tools/generera.mjs och provas med tre små knuffar, så att en lösning inte bara fungerar på en hårsmån.
- 2026-12-19 45 banor på tre våningar (Hjulhuset, Sorteringsloftet, Kvarnstensvåningen) och 60 dagliga banor. Bana 37, 39 och 41 gick inte med par 4 och fick par 3 (LOSSA=1) med andra frön.
- 2026-12-19 Våning 4–6 visas inte alls i 1.0 (de stod som «Snart»): Apple kan läsa «kommer snart» som ofärdigt innehåll (2.1). De läggs till med självuppdatering.
- 2026-12-19 Köpen enligt KONCEPT.md: Hela kvarnen $9.99 («Bäst värde»), Guldkvarnen $19.99, Kvarnnyckeln $4.99 («Populärast»), Banbyggarens låda $1.99 (startpaket, erbjuds en gång efter bana 8, 72 h; A/B: efter bana 6) och Ledtrådspåse $0.99 (förbrukning).
- 2026-12-19 Ljudet är syntes (effekter och en egen syntslinga per plats). AI-ljuden är inte godkända av Carl än, så de går via GPU-kön och ut med självuppdatering först efter hans ja.
- 2026-12-19 Åldersgräns 4+ (inget våld), kategori Games → Puzzle, Family. 15 språk, översatta av fyra agenter och provade med tools/i18n.mjs koll.
- 2026-12-19 Likhetskollen gav 33 % mot Burrowbright (skalet). Skärmlagret (skarm.js) och guiden skrevs om med egen kod (Bram i guidens pratbubbla) → 26 %. kit.js och typsnittet är gemensamma enligt pixelstilsregeln.
- 2026-12-19 Servern rollbrook.8bitcat.io är driftsatt (Worker + Durable Object), serverprovet godkänt. App Privacy: User ID + Gameplay Content (funktion) och statistikens rader (analys), inget kopplat till användaren.
- 2026-12-19 Stilkoll mot Drömgården-stilen före inskick: rutorna gick från blå ritning till varmt ritpapper (pergament i träram, mörkt bläck), kvarnen fick ljus vänstersida, skuggsida och sel-out, Bram och buskarna markskugga, våningens namn en björkskylt och banrubriken ryms bredvid stjärnorna. Likhet 26 % (burrowbright), 4 % (dromgarden-app).
- 2026-12-19 Bygge 2 ersatte bygge 1 i inskicket (bygge 1 hade den blå stilen). Apple svarade 500 på en statusfråga under uppladdningen; bygget blev ändå VALID.
- 2026-12-19 Inskickad: 1.0 (2), reviewSubmission 3365c5ea-dc4e-4e45-ad2d-53679c6ded96, AFTER_APPROVAL, köpen hela/guld/nyckel/lada/pase i samma inskick. Inget pris eller namn behövde väljas utöver KONCEPT.md.
- 2026-12-19 AI-ljudet (4 låtar + 24 ljud) står i GPU-kön (job-000311) och kodas till ai-ljud/ut-rb/spel/. Det går in i spelet först när Carl sagt ja, som självuppdatering.
- 2026-12-19 Apprapporten: https://kingensdator.taildec823.ts.net/rapport/rollbrook-marble-run-puzzle/ (34 förslag, 30 som självuppdatering). De 12 buggarna och regelbrotten rättas direkt och släpps som självuppdatering efter godkännandet; resten när Carl kryssar i tornet.
- 2026-12-19 Carls val ur rapporten (34 st) byggs i hans ordning och går ut som självuppdatering efter Apples godkännande av 1.0 (2). s3 och s7 kräver nytt bygge, p4 och p6 görs i App Store Connect.
- 2026-12-19 u1: stängkrysset har en egen kvadrat på minst 44 pt (räknas om per skärm), registreras sist och utan nyp.
- 2026-12-19 u2 u3 u7 u9 m5 p1 (commit 204c764): prickarna efter körningen, guiden flyttar sig undan på 430 och långa språk, samlingens namn bryts, Tinker Lane-ikonen, erbjudanden även när vinstrutan stängs.
- 2026-12-19 u4: erbjudandet visar det man får i egna lappar (ledtrådar med antal, kulmönstren, våningarna). Rekommenderat val: samma bildpunktsstorlek som resten, ingen uppförstoring.
- 2026-12-19 u5: drop- och lamprutan på kvarnen säger «4 i rad» och «3 ledtrådar». Är skärmen för smal visas bara siffran.
- 2026-12-19 u6: köpknapparna i butiken är 27 bildpunkter höga (minst 44 pt).
- 2026-12-19 u8: korten i Dagens gåva börjar under stängkrysset.
- 2026-12-19 Typsnittet fick tecknet ∞ (visades som «?» för den som har Hela kvarnen).
- 2026-12-19 m1/m2: bana 2 löser spelaren själv. På bana 3 säger Bram «tryck på rännan för att vända den» (steget går vidare först när en del vänts) och sedan kommer ledtrådssteget, där guidens ledtråd är gratis. Utlagda rännor har en liten böjd pil tills spelaren vänt delar 6 gånger. Fria guidesteg står under lådan i stället för över tratten.
- 2026-12-19 m3: efter bana 5 går «Nästa bana» en gång via kvarnen, där Bram pekar på Gåva. Är gåvan redan tagen den dagen avslutas guiden tyst och banan startar.
- 2026-12-19 m4/p2: tredje missen på en bana ger Brams ruta «Visa en del» (gratis, en gång per bana); lådan kommer tidigast vid nästa miss. Erbjudandena säger hur många kluriga banor ledtrådarna räcker till (påse 3, låda 5, nyckel 8: rekommenderat antagande 1–2 ledtrådar per bana), och påsen nämner gåvan när ledtrådarna är slut.
- 2026-12-19 p3 klar: korningar_<n> och ledtradar_<n> skickas när en bana klaras första gången (intro_klar, kop_*, erbj_nej_ gjordes tidigare).
