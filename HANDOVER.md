# HANDOVER – Rollbrook: Marble Run Puzzle (2026-12-18 kväll)

## Läget nu
**Spelet är inte påbörjat.** Konceptet släpptes till produktion 2026-12-18 14:12, men ingen session har börjat bygga.

- I mappen finns bara `KONCEPT.md`, `koncept/` (två konceptbilder) och den här filen.
- Ingen kod. Namnet är inte reserverat i App Store Connect. Ingen BESLUT.md.
- I tornet står `fas` fortfarande på «startar» (`D:/GamesProjects/studio/fabrik/koncept/k-202612132026-5.json`).
- Git-repot skapades nu, bara för att kunna committa den här överlämningen.

## Varför det stannade
Tornets startskript `D:\GamesProjects\kontrolltorn\app\data\start-1797599578138.ps1` fick «SAKNAS» två gånger
(14:13 och 14:14, se `start-1797599578138.bud.log`), alltså ingen chatt i mappen att skicka uppdraget till.
Efter det slutade loggen. Uppdraget skickades aldrig, och skriptets reserv (att köra uppdraget utan fönster) kördes
aldrig heller. Troligen stängdes skriptet i förtid. Att skriptet har slutat för tidigt är ett fel i tornet som bör ses över.

## Klart
Inget av själva uppdraget.

## Väntar
Varken på Apple, byggkön eller grafikkortet. Bygget väntar bara på att en session startar det.
Carl fick frågan om sessionen «Spelets framsteg» skulle köra uppdraget, men har inte svarat än.

## Nästa steg (när sessionen väcks)
Kör hela uppdraget i `D:\GamesProjects\kontrolltorn\app\data\start-1797599578138.txt`, från punkt 1 (punkt 0, git init, är gjord):
1. Reservera namnet med `mobilfabriken/app/tools/ny-app.mjs` och sätt `fas` till «plan».
2. Bygg spelet (Matter.js, mobilfabrikens spelskal, Drömgården-stilen med kit.js).
3. Grafik, ljud och musik via grafikkortets kö.
4. Bygg hemma via BYGGKO.md, kör inskickskoll.py, skicka till TestFlight och sedan in (AFTER_APPROVAL).
5. Lägg in appen i `kontrolltorn/sessioner.json` och skicka klart-notiser med `klart.mjs`.

## Öppna frågor
Inga till Carl. Enligt uppdraget tas rekommenderade val utan att fråga, och de skrivs i BESLUT.md.

## Bevis
- `D:\GamesProjects\kontrolltorn\app\data\start-1797599578138.bud.log` (två SAKNAS, sedan inget)
- Konceptets `fas: "startar"` i k-202612132026-5.json
