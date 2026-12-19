// Rollbrook – allt som går att balansera: lagren, fienderna, vakterna, vapnen, byggnaderna, köpen och gåvorna.
// Siffrorna kan skrivas över från servern (fjarr.js läser balans.json), så att ekonomin kan styras utan bygge (G4).

// ---------- grottans fyra miljöer och tolv lager ----------
export const MILJO = {
  rot: { namn: ['Root Tunnels', 'Rotgångarna'], golv: 'rot', fiender: ['mask', 'sugga', 'loppa'], vakt: 'jattemask', musik: 'rotter' },
  kri: { namn: ['Crystal Caves', 'Kristallgrottorna'], golv: 'kri', fiender: ['kvalster', 'spindling', 'mal'], vakt: 'kristallspindel', musik: 'kristall' },
  svp: { namn: ['Glowshroom Grotto', 'Lyssvampsgrottan'], golv: 'svp', fiender: ['sporboll', 'svampis', 'snigel'], vakt: 'svampjatte', musik: 'kristall' },
  glo: { namn: ['The Glowing Core', 'Den glödande kärnan'], golv: 'glo', fiender: ['glodlarv', 'magmasnigel', 'gnista'], vakt: 'glodkung', musik: 'karnan' },
};
// lager 1–12: miljö, vaktens namn och hur svårt det är (h = fiendernas liv, n = hur många)
export const LAGER = [
  null,
  { m: 'rot', vakt: ['Old Wormy', 'Gamle Masken'], h: 1.0, n: 1.0 },
  { m: 'rot', vakt: ['Rootgnaw', 'Rotgnagaren'], h: 1.3, n: 1.12 },
  { m: 'rot', vakt: ['Mother Loam', 'Mylla-Mor'], h: 1.6, n: 1.24 },
  { m: 'kri', vakt: ['The Glitter Spider', 'Glitterspindeln'], h: 2.0, n: 1.32 },
  { m: 'kri', vakt: ['Prism Widow', 'Prismaänkan'], h: 2.4, n: 1.42 },
  { m: 'kri', vakt: ['Queen Shard', 'Drottning Skärva'], h: 2.8, n: 1.52 },
  { m: 'svp', vakt: ['Puffcap the Big', 'Puffhatt den store'], h: 3.3, n: 1.6 },
  { m: 'svp', vakt: ['Old Mossbeard', 'Gamle Mossaskägg'], h: 3.8, n: 1.7 },
  { m: 'svp', vakt: ['The Spore King', 'Sporkungen'], h: 4.4, n: 1.8 },
  { m: 'glo', vakt: ['Ember Beetle', 'Glödbaggen'], h: 5.0, n: 1.88 },
  { m: 'glo', vakt: ['Cinder Lord', 'Askherren'], h: 5.7, n: 1.96 },
  { m: 'glo', vakt: ['The Core Heart', 'Kärnhjärtat'], h: 6.5, n: 2.1 },
];
export const ANTAL_LAGER = 12;
export const STARTLAGER = [1, 4, 7, 10];   // man kan börja här när vakten ovanför är besegrad

// ---------- fienderna (storlek i bildpunkter, fart i bildpunkter/s, liv, skada per beröring och sekund) ----------
export const FIENDE = {
  mask: { namn: ['Earthworm', 'Daggmask'], r: 5, fart: 13, liv: 9, skada: 6, xp: 1 },
  sugga: { namn: ['Pillbug', 'Gråsugga'], r: 5, fart: 21, liv: 7, skada: 5, xp: 1, ogon: '#ffe06a' },
  loppa: { namn: ['Soil Flea', 'Jordloppa'], r: 4, fart: 30, liv: 5, skada: 4, xp: 1, hopp: true },
  kvalster: { namn: ['Crystal Mite', 'Kristallkvalster'], r: 5, fart: 18, liv: 16, skada: 7, xp: 2, ogon: '#b8ecf8' },
  spindling: { namn: ['Spiderling', 'Spindelunge'], r: 5, fart: 30, liv: 11, skada: 6, xp: 2, ogon: '#ff9a84' },
  mal: { namn: ['Glow Moth', 'Lysmal'], r: 5, fart: 26, liv: 10, skada: 6, xp: 2, fladder: true },
  sporboll: { namn: ['Puffball', 'Röksvamp'], r: 6, fart: 11, liv: 34, skada: 9, xp: 3 },
  svampis: { namn: ['Shroomling', 'Svampis'], r: 5, fart: 22, liv: 20, skada: 8, xp: 2 },
  snigel: { namn: ['Cave Slug', 'Grottsnigel'], r: 6, fart: 14, liv: 30, skada: 9, xp: 3, ogon: '#c8f0a0' },
  glodlarv: { namn: ['Ember Grub', 'Glödlarv'], r: 5, fart: 22, liv: 30, skada: 10, xp: 3 },
  magmasnigel: { namn: ['Magma Slug', 'Magmasnigel'], r: 7, fart: 13, liv: 60, skada: 13, xp: 4 },
  gnista: { namn: ['Spark Fly', 'Gnistfluga'], r: 4, fart: 36, liv: 16, skada: 8, xp: 2, fladder: true },
};
// vakterna: fyra sorter, en per miljö; liv räknas om med lagrets h
export const VAKT = {
  jattemask: { r: 13, fart: 20, liv: 340, skada: 16 },
  kristallspindel: { r: 12, fart: 26, liv: 420, skada: 18 },
  svampjatte: { r: 14, fart: 15, liv: 500, skada: 20 },
  glodkung: { r: 14, fart: 24, liv: 580, skada: 24 },
};

// ---------- vapen och egenskaper som väljs i dykningen (fem nivåer var) ----------
// lås: vad som låser upp valet ('start', 'smedja', 'svampbod2', 'stall', 'lager4')
export const VAPEN = {
  borr: { namn: ['Drill', 'Borr'], text: ['Jabs the nearest critter.', 'Stöter mot närmaste kryp.'], las: 'start' },
  lampa: { namn: ['Lamp Glow', 'Lampsken'], text: ['Your light burns critters inside it.', 'Ljuset bränner kryp som kommer nära.'], las: 'start' },
  sten: { namn: ['Pebble Sling', 'Kiselslunga'], text: ['Flings pebbles at critters.', 'Slungar kiselstenar mot kryp.'], las: 'start' },
  rotter: { namn: ['Thorn Roots', 'Taggrötter'], text: ['Thorny roots spin around Pim.', 'Taggiga rötter snurrar runt Pim.'], las: 'start' },
  skalv: { namn: ['Ground Pound', 'Jordskalv'], text: ['Pim stomps and shakes the ground.', 'Pim stampar så marken skakar.'], las: 'smedja' },
  sporer: { namn: ['Spore Puffs', 'Sporpuffar'], text: ['Leaves clouds of tickly spores.', 'Lämnar moln av kittliga sporer.'], las: 'svampbod2' },
  malar: { namn: ['Spark Moths', 'Gnistmalar'], text: ['Little moths chase critters.', 'Små malar jagar kryp.'], las: 'stall' },
  kristall: { namn: ['Crystal Shards', 'Kristallskärvor'], text: ['Shards fly ahead of Pim.', 'Skärvor flyger framför Pim.'], las: 'lager4' },
};
export const EGEN = {
  hjarta: { namn: ['Big Heart', 'Stort hjärta'], text: ['+20% health.', '+20 % hälsa.'], las: 'start' },
  tassar: { namn: ['Quick Paws', 'Snabba tassar'], text: ['+8% speed.', '+8 % fart.'], las: 'start' },
  magnet: { namn: ['Glimmer Nose', 'Glimmernos'], text: ['Pick up glimmer from further away.', 'Plockar glimmer längre bort.'], las: 'start' },
  kraft: { namn: ['Strong Arms', 'Starka armar'], text: ['+12% damage.', '+12 % skada.'], las: 'start' },
  takt: { namn: ['Busy Hands', 'Flinka händer'], text: ['Weapons are 8% faster.', 'Vapnen är 8 % snabbare.'], las: 'start' },
  pansar: { namn: ['Bark Coat', 'Barkrock'], text: ['Take 8% less damage.', 'Tål 8 % mer.'], las: 'smedja' },
  lykta: { namn: ['Bright Wick', 'Klar veke'], text: ['+12% light radius.', '+12 % ljuscirkel.'], las: 'start' },
  laka: { namn: ['Herb Tea', 'Örtte'], text: ['Slowly heals Pim.', 'Läker Pim lite i taget.'], las: 'svampbod2' },
  tur: { namn: ['Lucky Clover', 'Klöverlycka'], text: ['+12% glimmer.', '+12 % glimmer.'], las: 'stall' },
};
export const MAXNIVA = 5;
export const PLATSER = { vapen: 4, egen: 4 };

// ---------- borrar, lampor och skalbaggar (väljs i byn före dykningen) ----------
export const BORRAR = {
  stal: { namn: ['Steel Drill', 'Stålborren'], text: ['Sturdy and simple.', 'Stadig och enkel.'], las: 'start' },
  rot: { namn: ['Root Drill', 'Rotborren'], text: ['Hits slow critters down.', 'Träffar bromsar krypen.'], las: 'smedja2' },
  glod: { namn: ['Ember Drill', 'Glödborren'], text: ['Hits set critters smouldering.', 'Träffar får krypen att pyra.'], las: 'smedja3' },
  kristall: { namn: ['Crystal Drill', 'Kristallborren'], text: ['Every hit splinters into shards.', 'Varje träff splittras i skärvor.'], las: 'kop' },
};
// borrträdet: fem steg per borr, köps i smedjan
export const BORRSTEG = [
  { namn: ['Sharper tip', 'Vassare spets'], kost: 120 },
  { namn: ['Longer reach', 'Längre räckvidd'], kost: 300 },
  { namn: ['Faster spin', 'Snabbare varv'], kost: 650 },
  { namn: ['Double jab', 'Dubbelstöt'], kost: 1300 },
  { namn: ['Master drill', 'Mästarborr'], kost: 2600 },
];
export const LAMPOR = {
  sprackla: { namn: ['Speckled Lamp', 'Spräckliga lampan'], text: ['Pim\'s old headlamp.', 'Pims gamla pannlampa.'], las: 'start', r: 1.0, bran: 1.0 },
  bred: { namn: ['Wide Lamp', 'Breda lampan'], text: ['A much wider circle of light.', 'En mycket större ljuscirkel.'], las: 'lager3', r: 1.3, bran: 0.9 },
  het: { namn: ['Hot Lamp', 'Heta lampan'], text: ['Smaller light that burns hard.', 'Mindre ljus som bränner hårt.'], las: 'lager6', r: 0.92, bran: 1.9 },
};
export const BAGGAR = {
  ingen: { namn: ['No beetle', 'Ingen skalbagge'], text: ['Pim digs alone.', 'Pim gräver ensam.'], las: 'start' },
  bumle: { namn: ['Bumble', 'Bumle'], text: ['Gathers glimmer for Pim.', 'Samlar glimmer åt Pim.'], las: 'stall' },
  skrapa: { namn: ['Scratch', 'Skrapa'], text: ['Nips at nearby critters.', 'Nyper kryp i närheten.'], las: 'svit3' },
  pansar: { namn: ['Shellby', 'Pansarn'], text: ['Blocks one hit each layer.', 'Stoppar en träff per lager.'], las: 'svit7' },
  stjarnis: { namn: ['Twinkle', 'Stjärnis'], text: ['Shoots little stars.', 'Skjuter små stjärnor.'], las: 'svit14' },
  glodis: { namn: ['Glowy', 'Glödis'], text: ['Zaps critters with bright sparks.', 'Zappar kryp med klara gnistor.'], las: 'kop' },
};

// ---------- byn ----------
// Varje stuga byggs en gång (kost[0]) och byggs sedan ut (kost[1…]). Svampbodens takt i glimmer per timme.
export const STUGOR = {
  kok: { namn: ['Granny\'s Kitchen', 'Mormors kök'], text: ['Buy lasting upgrades for every dive.', 'Köp bestående förbättringar till varje dykning.'], kost: [0] },
  bod: { namn: ['Mushroom Shed', 'Svampboden'], text: ['Grows glimmer while you are away.', 'Odlar glimmer medan du är borta.'], kost: [0, 300, 800, 2000, 4500], takt: [30, 45, 65, 90, 120], timmar: 8 },
  smedja: { namn: ['Smithy', 'Smedjan'], text: ['Upgrade drills. Unlocks Ground Pound and Bark Coat.', 'Bygg om borrarna. Låser upp Jordskalv och Barkrock.'], kost: [150, 900, 2400] },
  stall: { namn: ['Beetle Stable', 'Skalbaggsstallet'], text: ['Beetle friends. Unlocks Spark Moths and Lucky Clover.', 'Skalbaggsvänner. Låser upp Gnistmalar och Klöverlycka.'], kost: [400] },
};
// Mormors kök: bestående förbättringar (fem steg var)
export const KOK = {
  liv: { namn: ['Hearty Soup', 'Mustig soppa'], text: ['+10 health', '+10 hälsa'], kost: [100, 250, 550, 1100, 2200] },
  skada: { namn: ['Spicy Stew', 'Stark gryta'], text: ['+6% damage', '+6 % skada'], kost: [150, 350, 750, 1500, 3000] },
  fart: { namn: ['Berry Juice', 'Bärsaft'], text: ['+4% speed', '+4 % fart'], kost: [120, 300, 650, 1300, 2600] },
  nos: { namn: ['Sniff Snacks', 'Nosgodis'], text: ['+15% pickup range', '+15 % plockavstånd'], kost: [80, 200, 450, 900, 1800] },
  glimmer: { namn: ['Honey Cake', 'Honungskaka'], text: ['+8% glimmer', '+8 % glimmer'], kost: [200, 450, 900, 1800, 3600] },
  ljus: { namn: ['Lamp Oil', 'Lampolja'], text: ['+6% light', '+6 % ljus'], kost: [100, 250, 550, 1100, 2200] },
};

// ---------- köpen (App Store) ----------
// id i App Store Connect: io.eightbitcat.rollbrook.<nyckel>. forbruk = förbrukningsköp, resten är engångsköp som går att återställa.
// sek = sekundär prisvisning när App Store inte svarat (webben, proven); riktiga priser kommer från StoreKit.
export const KOP = {
  allt: { namn: ['Whole Burrow Bundle', 'Hela grytet'], text: ['Everything below in one bundle: Glowy, 1,500 glimmer, an extra upgrade choice, the double shed and the Crystal Drill.', 'Allt nedan i ett paket: Glödis, 1 500 glimmer, ett extra uppgraderingsval, dubbel svampbod och Kristallborren.'], sek: '129 kr', usd: '$12.99' },
  gravarlada: { namn: ['Digger\'s Crate', 'Grävarlådan'], text: ['The beetle Glowy, 1,500 glimmer and an extra upgrade choice in every dive.', 'Skalbaggen Glödis, 1 500 glimmer och ett extra uppgraderingsval i varje dykning.'], sek: '25 kr', usd: '$1.99', basta: true },
  dubbelbod: { namn: ['Double Mushroom Shed', 'Dubbel svampbod'], text: ['The shed grows glimmer twice as fast and holds twice as much. Forever.', 'Svampboden odlar dubbelt så fort och rymmer dubbelt så mycket. För alltid.'], sek: '49 kr', usd: '$4.99' },
  kristallborr: { namn: ['Crystal Drill', 'Kristallborren'], text: ['A new drill tree with five upgrades and its own look. Every hit splinters into shards.', 'Ett nytt borrträd med fem steg och eget utseende. Varje träff splittras i skärvor.'], sek: '79 kr', usd: '$7.99' },
  // förbrukningsköp (G3: prisstegen har ett köp på ≤ $0.99 och ett på ≥ $19.99). Går inte att återställa.
  skattkista: { namn: ['Treasure Chest', 'Skattkistan'], text: ['40,000 glimmer: enough for almost every upgrade in the village.', '40 000 glimmer: räcker till nästan varje förbättring i byn.'], sek: '249 kr', usd: '$19.99', forbruk: true, glimmer: 40000 },
  glimmerpung: { namn: ['Glimmer Pouch', 'Glimmerpung'], text: ['2,000 glimmer for the kitchen or the smithy.', '2 000 glimmer till köket eller smedjan.'], sek: '12 kr', usd: '$0.99', forbruk: true, glimmer: 2000 },
};
export const KOPORDNING = ['allt', 'gravarlada', 'dubbelbod', 'kristallborr', 'skattkista', 'glimmerpung'];

// ---------- dagens gåva: sju kort ----------
export const GAVOR = [
  { glimmer: 100 }, { glimmer: 150 }, { glimmer: 200 }, { glimmer: 250 },
  { glimmer: 300, lada: true }, { glimmer: 350 }, { glimmer: 800, stor: true },
];

// ---------- dykningens tider (sekunder) ----------
export const TID = { lager: 180, forsta: 95, dagens: 90 };
// XP som behövs till nästa nivå
export const xpTill = (niva) => Math.round(5 + niva * 4 + niva * niva * 0.35);
// glimmer man tar hem: ju djupare, desto mer per korn
export const glimmerFaktor = (lager) => 1 + (lager - 1) * 0.22;
