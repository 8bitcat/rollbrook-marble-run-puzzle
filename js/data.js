// Rollbrook – spelets innehåll: delarna, kvarnens våningar, kulsamlingen, dagens gåvor och köpen.
// Alla texter är par [engelska, svenska]; de andra språken ligger i js/i18n/<kod>.js.

// delarna spelaren drar ut på tavlan (nyckeln är lådans typ; tecknet är det som läggs på kartan)
export const DELAR = {
  ramp: { tecken: ['r', 'l'], namn: ['Chute', 'Ränna'], text: ['Rolls marbles sideways. Tap it to flip. Side by side they make one long chute.', 'Rullar kulorna åt sidan. Tryck för att vända. Bredvid varandra blir de en lång ränna.'] },
  tratt: { tecken: ['v'], namn: ['Funnel', 'Tratt'], text: ['Catches marbles and drops them straight down the middle.', 'Fångar kulorna och släpper dem rakt ner i mitten.'] },
  studs: { tecken: ['o'], namn: ['Bumper', 'Studs'], text: ['A rubber knob. Marbles bounce off it.', 'En gummiknopp. Kulorna studsar mot den.'] },
  vaxel: { tecken: ['x', 'X'], namn: ['Switch', 'Växel'], text: ['Sends one marble left, the next right, and so on. Tap to pick the first side.', 'Skickar en kula åt vänster, nästa åt höger och så vidare. Tryck för att välja första sidan.'] },
  magnet: { tecken: ['m', 'n'], namn: ['Magnet chute', 'Magnetränna'], text: ['Shoots marbles fast in the arrow direction. Tap to flip.', 'Skjuter iväg kulorna snabbt åt pilens håll. Tryck för att vända.'] },
  SR: { tecken: ['R'], namn: ['Red gate', 'Röd sluss'], text: ['Only red marbles fall through. The rest roll off to the right.', 'Bara röda kulor faller igenom. De andra rullar av åt höger.'] },
  SB: { tecken: ['B'], namn: ['Blue gate', 'Blå sluss'], text: ['Only blue marbles fall through. The rest roll off to the right.', 'Bara blå kulor faller igenom. De andra rullar av åt höger.'] },
  SG: { tecken: ['G'], namn: ['Green gate', 'Grön sluss'], text: ['Only green marbles fall through. The rest roll off to the right.', 'Bara gröna kulor faller igenom. De andra rullar av åt höger.'] },
  hiss: { tecken: ['h', 'H'], namn: ['Marble lift', 'Kulhiss'], text: ['Catches a marble, lifts it two rows and lets it out at the top. Tap it to pick the side.', 'Fångar en kula, lyfter den två rader och släpper ut den högst upp. Tryck för att välja sida.'] },
  tunnel: { tecken: ['u', 'U'], namn: ['Tunnel', 'Tunnel'], text: ['Lay two: one in, one out. A marble that rolls in pops out of the other. Tap one to swap in and out.', 'Lägg två: en in och en ut. En kula som rullar in kommer ut ur den andra. Tryck för att byta in och ut.'] },
  kugg: { tecken: ['k', 'K'], namn: ['Gear chute', 'Kugghjulsränna'], text: ['A cog tips the chute the other way every 1.4 seconds. Tap it to pick the first side.', 'Ett kugghjul vänder rännan åt andra hållet var 1,4 sekund. Tryck för att välja första sidan.'] },
  SY: { tecken: ['Y'], namn: ['Yellow gate', 'Gul sluss'], text: ['Only yellow marbles fall through. The rest roll off to the right.', 'Bara gula kulor faller igenom. De andra rullar av åt höger.'] },
};
export const LADORDNING = ['ramp', 'tratt', 'studs', 'vaxel', 'magnet', 'hiss', 'tunnel', 'kugg', 'SR', 'SB', 'SG', 'SY'];
export const TECKEN_TYP = { r: 'ramp', l: 'ramp', v: 'tratt', o: 'studs', x: 'vaxel', X: 'vaxel', m: 'magnet', n: 'magnet', h: 'hiss', H: 'hiss', u: 'tunnel', U: 'tunnel', k: 'kugg', K: 'kugg', R: 'SR', B: 'SB', G: 'SG', Y: 'SY' };
// första gången en ny del dyker upp i lådan visas den här rutan
// (tunnel = kartans fasta tunnlar på våning 2; deltunnel = tunneln spelaren själv lägger på våning 5)
export const NY_DEL = { tratt: 3, studs: 6, vaxel: 15, sluss: 18, magnet: 23, tunnel: 25, hiss: 45, deltunnel: 60, kugg: 75 };

// kvarnens våningar: 15 banor var. Våning 4–6 (rapporten s1) har en ny del var: hissen, tunneln och kugghjulet.
export const PER_VANING = 15;
export const VANINGAR = [
  { namn: ['The Wheel House', 'Hjulhuset'], text: ['Chutes, funnels and bumpers get the water wheel turning.', 'Rännor, trattar och studsar får vattenhjulet att snurra.'], farg: 'tra' },
  { namn: ['The Sorting Loft', 'Sorteringsloftet'], text: ['Switches, colour gates, magnet chutes and tunnels.', 'Växlar, färgslussar, magnetrännor och tunnlar.'], farg: 'bla' },
  { namn: ['The Millstone Floor', 'Kvarnstensvåningen'], text: ['Everything at once, with more colours and more stones.', 'Allt på en gång, med fler färger och fler stenar.'], farg: 'rod' },
  { namn: ['The Lift House', 'Hisshuset'], text: ['Marble lifts carry marbles back up the board.', 'Kulhissar bär kulorna upp på tavlan igen.'], farg: 'gron' },
  { namn: ['The Tunnel Cellar', 'Tunnelkällaren'], text: ['Lay your own tunnels under the stones.', 'Lägg egna tunnlar under stenarna.'], farg: 'bla' },
  { namn: ['The Wheel Top', 'Kvarnhjulets topp'], text: ['Gear chutes tip back and forth while the marbles roll.', 'Kugghjulsrännor vickar fram och tillbaka medan kulorna rullar.'], farg: 'gul' },
  // Våning 7–9 (balansen 23 dec): samma delar, men några sitter redan fast på tavlan
  { namn: ['The Water Loft', 'Vattenloftet'], text: ['Lifts and magnets are bolted to the board. Use them!', 'Hissar och magneter sitter fast på tavlan. Använd dem!'], farg: 'tra' },
  { namn: ['The Cog Room', 'Kuggrummet'], text: ['Old cogs and switches still turn in here.', 'Här snurrar gamla kugghjul och växlar än.'], farg: 'bla' },
  { namn: ['The Weathervane', 'Vindflöjeln'], text: ['Two bolted parts at a time, and the whole box to build with.', 'Två fasta delar åt gången, och hela lådan att bygga med.'], farg: 'rod' },
];
export const BYGGDA_VANINGAR = 9;
// kvarnen på startskärmen visar sex våningar åt gången och flyttar sig uppåt med spelaren
export const VISADE_VANINGAR = 6;

// ---------- balansen (mäts med balansagenten, C:/GamesProjects/balansagenten) ----------
// Bram lägger en del gratis efter tredje missen på en bana och sedan efter var femte
export const BRAM = { forsta: 3, sedan: 5 };
// gratis ledtrådar: var femte klarad bana och var femtonde (en hel våning)
export const LEDGAVA = { var5: 1, var15: 3 };

// glaskulornas utseenden (kulsamlingen). Färgen visar alltid vilken kopp kulan ska till; mönstret är utseendet.
export const SKAL = {
  glas: { namn: ['Clear glass', 'Klarglas'], hur: ['From the start', 'Från början'] },
  virvel: { namn: ['Swirl', 'Virvel'], hur: ['Builder\'s Box', 'Banbyggarens låda'] },
  kattoga: { namn: ['Cat\'s eye', 'Kattöga'], hur: ['Builder\'s Box', 'Banbyggarens låda'] },
  prick: { namn: ['Dotty', 'Prickig'], hur: ['Daily gift, day 5', 'Dagens gåva, dag 5'] },
  stjarna: { namn: ['Starry', 'Stjärnströdd'], hur: ['{0} days played', '{0} speldagar'], dagar: 3 },
  rand: { namn: ['Striped', 'Randig'], hur: ['Finish the Wheel House', 'Klara Hjulhuset'] },
  bubbla: { namn: ['Bubbly', 'Bubblig'], hur: ['Daily level', 'Dagens bana'] },
  regnbage: { namn: ['Rainbow', 'Regnbåge'], hur: ['{0} days played', '{0} speldagar'], dagar: 7 },
  mane: { namn: ['Moonstone', 'Månsten'], hur: ['Daily gift, day 7', 'Dagens gåva, dag 7'] },
  kvarn: { namn: ['Millstone', 'Kvarnsten'], hur: ['Finish the Sorting Loft', 'Klara Sorteringsloftet'] },
  guld: { namn: ['Gold', 'Guld'], hur: ['Golden Mill', 'Guldkvarnen'] },
  // mästarstjärnorna (rapporten s4): 15 banor går att klara med en del färre än målet
  koppar: { namn: ['Copper', 'Koppar'], hur: ['5 master stars', '5 mästarstjärnor'], mastare: 5 },
  jade: { namn: ['Jade', 'Jade'], hur: ['10 master stars', '10 mästarstjärnor'], mastare: 10 },
  solsten: { namn: ['Sunstone', 'Solsten'], hur: ['15 master stars', '15 mästarstjärnor'], mastare: 15 },
  // speldagar (balansen 23 dec): något nytt de dagar ingen våning öppnas
  fisk: { namn: ['Fish', 'Fisk'], hur: ['{0} days played', '{0} speldagar'], dagar: 4 },
  krona: { namn: ['Crown', 'Krona'], hur: ['{0} days played', '{0} speldagar'], dagar: 8 },
  rutig: { namn: ['Checkered', 'Rutig'], hur: ['{0} days played', '{0} speldagar'], dagar: 9 },
  ring: { namn: ['Ringed', 'Ringad'], hur: ['{0} days played', '{0} speldagar'], dagar: 10 },
  blixt: { namn: ['Lightning', 'Blixt'], hur: ['{0} days played', '{0} speldagar'], dagar: 11 },
  not: { namn: ['Note', 'Not'], hur: ['{0} days played', '{0} speldagar'], dagar: 13 },
  snigel: { namn: ['Snail', 'Snigel'], hur: ['{0} days played', '{0} speldagar'], dagar: 14 },
  // 30 dagliga banor (rapporten s6); månadens kulor (man1–man12) läggs till i samlingen när de finns
  komet: { namn: ['Comet', 'Komet'], hur: ['30 daily levels', '30 dagliga banor'] },
};
export const SKALORDNING = Object.keys(SKAL);
// kulorna för speldagar, i ordning: [dagar, kula]
export const DAGSKAL = SKALORDNING.filter((k) => SKAL[k].dagar).map((k) => [SKAL[k].dagar, k]).sort((a, b) => a[0] - b[0]);

// dagens gåva: sju kort, ett per dag man spelar. Dag 5 och 7 har ett nytt kulmönster (eller ledtrådar om man har det).
export const GAVOR = [
  { ledtradar: 1 }, { ledtradar: 1 }, { ledtradar: 2 }, { ledtradar: 1 },
  { ledtradar: 1, skal: 'prick' }, { ledtradar: 2 }, { ledtradar: 3, skal: 'mane', stor: true },
];

// köpen i App Store (io.eightbitcat.rollbrook.<nyckel>), priserna i USD är reserv tills Apples priser har hämtats
export const KOP = {
  hela: { namn: ['The Whole Mill', 'Hela kvarnen'], text: ['Every floor open, unlimited hints and every marble design.', 'Alla våningar öppna, obegränsat med ledtrådar och alla kulmönster.'], usd: '$9.99', basta: true },
  guld: { namn: ['The Golden Mill', 'Guldkvarnen'], text: ['Everything in The Whole Mill, plus gold marbles and a golden water wheel. Thank you for building with us!', 'Allt i Hela kvarnen, och dessutom guldkulor och ett gyllene vattenhjul. Tack för att du bygger med oss!'], usd: '$19.99' },
  nyckel: { namn: ['The Mill Key', 'Kvarnnyckeln'], text: ['Opens every floor right away, plus 15 hints.', 'Öppnar alla våningar direkt och ger 15 ledtrådar.'], usd: '$4.99' },
  lada: { namn: ['Builder\'s Box', 'Banbyggarens låda'], text: ['10 hints and two marble designs: Swirl and Cat\'s eye.', '10 ledtrådar och två kulmönster: Virvel och Kattöga.'], usd: '$1.99' },
  pase: { namn: ['Hint Pouch', 'Ledtrådspåse'], text: ['5 hints. Each hint shows where one part goes.', '5 ledtrådar. Varje ledtråd visar var en del ska ligga.'], usd: '$0.99', forbruk: true, ledtradar: 5 },
};
// startpaketet först, sedan de permanenta köpen och sist ledtrådarna som förbrukas
export const KOPORDNING = ['lada', 'nyckel', 'hela', 'guld', 'pase'];
