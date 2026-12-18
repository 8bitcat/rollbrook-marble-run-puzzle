# Rollbrook: Marble Run Puzzle

*Kulbana (bygg banan, släpp kulorna)* · koncept k-202612132026-5 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-18 14:12:58

> Bygg kulbanor av rännor, trattar och studsar, och se glaskulorna rulla ner i rätt färgkopp.

Vid bäcken Rollbrook driver bävrarna en kulkvarn som sorterar glaskulor till hela dalen, men vårfloden har spolat bort halva maskineriet. Du är den nya banbyggaren. Varje bana är en del av kvarnen, och en fungerande bana får vattenhjulet att snurra igen och öppnar nästa del av kvarnen.

## Namn och sökord
Undertitel: **Physics puzzle & track builder**. Hette tidigare Rollbrook Marbles. «Rollbrook: Marble Run Puzzle» innehåller sökordet «marble run»: de tio första träffarna i App Store har 487 k betyg tillsammans, och 1 av dem har över 100 000. Det ger 55 poäng, mot 51 för «Physics Puzzle: Marble Mill».

Sökord: marble run, marble, ball run, physics puzzle, marble puzzle, track builder, rolling ball, sort puzzle

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 4, målgrupp 3, sticker ut 5, bygga 5 = **17** – Ett 2D-bräde i rutnät med rännor, trattar och studsar passar pusselbyggandet, och pixelgrafik i Drömgården-stilen ger glaskulor, bävrar och kvarnmiljön en varm och mysig känsla som ingen av de tio största har.
- vektor/platt: genre 4, målgrupp 4, sticker ut 3, bygga 5 = **16** – Rena former gör banan och färgkopparna lätta att läsa och går snabbt att bygga, men Pocket Marble Runs och Marble Run 2D ser redan ut så och stilen bär inte fantasin med bävrarnas kvarn.
- 3D (three.js): genre 5, målgrupp 4, sticker ut 1, bygga 2 = **12** – Riktig 3D ger bäst fysik och glans på kulorna, men nästan hela topplistan är redan blanka 3D-banor (Going Balls, Marble ASMR, Twisty Rails), och det är dyrast att bygga.

## Så spelas det
- Du ser banans start, där kulorna väntar högst upp, och färgkopparna längst ner.
- Du drar rännor, trattar, studsar och växlar från lådan in på tavlan.
- Du trycker på KÖR och ser kulorna rulla, studsa och dela sig.
- Om en kula hamnar fel stoppar du, flyttar en del och kör igen.
- Alla kulor i rätt kopp ger tre stjärnor om du använt få delar.
- Kvarnen visar en ny del som snurrar, och nästa bana öppnas.

## Kärnloop
- Läs banan och kopparna
- Placera delar
- Kör och se kulorna
- Justera tills alla kulor hamnar rätt och få stjärnor

## Huvudskärmen (skiss)
```
+----------------------------+
| BANA 12   KULOR 5   * * -  |
|  (o)(o)(o)  <- start       |
|   |                        |
|   '--.                     |
|      '--.     V            |
|         '--.  |            |
|   [studs]   o |            |
|               '__.         |
|                  |         |
|  [R]   [B]   [G]  koppar   |
| DELAR: [=] [V] [/] [O]     |
| [KOR!]  [ANGRA]  [BUTIK]   |
+----------------------------+
```

## Progression
Kvarnen har sex våningar med 15 banor var, och nya delar låses upp våning för våning (magnetrännor, hissar och tunnlar). Kvarnens vattenhjul och nästa del som ska byggas syns alltid på startskärmen. Glaskulor i nya färger och mönster samlas i en kulsamling.

## Skäl att komma tillbaka
- Dagens bana: samma för alla, med en topplista över vem som löste den med minst delar.
- Varje ny våning i kvarnen öppnar en ny del att leka med.
- Kulsamlingen har sällsynta kulor som bara finns i dagens bana, och serien förlåter en missad dag.

## Notiser
- Lokal: «Vattenhjulet står stilla på våning 3. En bana kvar.»
- Lokal: «Dagens bana har öppnat. Klarar du den med fyra delar?»
- Server: «Din vän Leo är online och löste dagens bana med tre delar.»

## Så får vi folk att betala
Spelet är gratis och utan annonser. Köpen ger ledtrådar, fler delar och snabbare väg till nya våningar. Fysikpussel har tydliga ögonblick då spelaren fastnar, och en ledtråd säljer bäst just där.

- Banbyggarens låda (29 kr): 10 ledtrådar som visar var en del ska ligga, och magnetrännan direkt – erbjuds: Efter bana 8, eller första gången spelaren har kört samma bana fem gånger, och det gäller i 72 timmar
- Kvarnnyckeln (49 kr): Öppnar nästa våning direkt och ger 15 ledtrådar – erbjuds: På kvarnskärmen när en våning är halvvägs klar
- Hela kvarnen (99 kr): Alla våningar, delar och kulfärger, och obegränsat med ledtrådar – erbjuds: I butiken när våning 2 är klar

Första erbjudandet: Efter bana 8, eller när spelaren har fastnat på en bana. Alla banor går att lösa utan ledtrådar och utan att betala. Köpen gör vägen kortare. Inga annonser och ingen spårning.

## Stil
Grafikstil: **pixel** – Pixel får högst summa (17) eftersom topplistan nästan bara har blanka 3D-banor och några platta 2D-byggare, så en varm pixelvärld med bävrar och kvarn sticker ut tydligast. Spelet byggs på ett rutnät sett rakt framifrån och har många små delar, så kit.js gör det snabbast att bygga, och uttrycket ligger nära konceptets egen beskrivning. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Ljus pixelgrafik i 16×16. Rännor av trä, trattar av koppar och studsar av gummi på en tavla av björkträ, med glaskulor som glänser och speglar ljuset. I bakgrunden finns bävrarnas kvarn med vattenhjul och bäcken. Banbyggaren är en bäver med blyertspenna bakom örat. Menyerna är ritningar på blått papper.

Palett: #23324a, #7a9a6c, #f4ecd8, #d9583b, #3f8ccf

## Ljud
Glad, lekfull musik med xylofon och ukulele (ACE-Step). Kulorna rasslar i rännorna, studsar och klingar ner i kopparna, och vattenhjulet plaskar (Stable Audio). Bävern ger korta tips (Orpheus).

## Motor
Ny, med Matter.js (öppen källkod) för fysiken, på mobilfabrikens spelskal (menyer, butik, notiser, stats8, betyg och fler spel).

## Konkurrensen i App Store (App Store-data)
- AMAZE!!! (CRAZY LABS BY TABTALE , G.P.): 1420076 betyg, 4.7★, Free
- Going Balls (SUPERSONIC STUDIOS LTD): 432028 betyg, 4.6★, Free
- Roller Splat! (Voodoo): 142547 betyg, 4.4★, Free
- Marble Master (Teewee Limited): 114092 betyg, 4.7★, Free
- Multi Maze 3D (CRAZY LABS BY TABTALE , G.P.): 76567 betyg, 4.6★, Free

## Risker
- Fysiken måste ge samma resultat varje gång, annars känns pusslen orättvisa.
- Det tar tid att bygga 90 bra banor, så de första 30 måste vara klara till 1.0.
- Placering av delar med fingret på en liten skärm måste vara exakt.

## Varför
Kulbanor är tillfredsställande att se på och sprids lätt som klipp. Pusslet har tydliga lägen där spelaren fastnar, vilket ger köp utan tvång, och vi får tre bonuspoäng för en ny genre.

Konceptsidan med bilder: https://claude.ai/artifact/MQ2xfANgxXtvwtrgz2bE7H
