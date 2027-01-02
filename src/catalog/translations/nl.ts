import type { GuideTranslations } from './types';

const nl: GuideTranslations = {
  '10000': {
    name: '10.000',
    summary:
      'Dobbelspel van stoppen of doorgaan: je legt de dobbelstenen die punten opleveren apart en gooit de rest opnieuw, met het risico alles te verliezen. Zodra een speler 10.000 bereikt, maken de anderen de ronde af.',
    scoringHelp:
      'Elke 1 is 100 waard, elke 5 is 50. Drie gelijke dobbelstenen zijn 100 × hun waarde (drie 1’en: 1.000). Een worp zonder enige scorende dobbelsteen kost je de punten van die beurt.',
    variants: 'Veel tafels voegen combinaties toe (straat, drie paren) of eisen een minimum om te openen.',
  },
  '2-pommes-3-pains': {
    name: '2 Pommes 3 Pains',
    summary: 'Je roept hardop het totaal aan zichtbare appels en daarna broden op drie stapels. Het spel eindigt wanneer de trekstapel leeg is.',
    scoringHelp: 'Wie zich vergist, pakt de kaarten uit het midden. Tel aan het einde 1 punt per gepakte kaart: de minste kaarten wint.',
  },
  '6-qui-prend': {
    name: '6 nimmt!',
    summary:
      'Iedereen legt tegelijk een kaart; die worden in vier rijen gelegd. Wie de zesde kaart van een rij legt, pakt die rij. Het spel eindigt wanneer iemand meer dan 66 hornkoppen heeft; het laagste totaal wint.',
    scoringHelp: 'Tel de hornkoppen op de kaarten die je deze ronde hebt gepakt: dat is je rondescore, die je optelt.',
  },
  '7-wonders-duel': {
    name: '7 Wonders Duel',
    summary:
      '7 Wonders voor twee: je neemt kaarten uit een structuur, verspreid over drie tijdperken. Je kunt direct winnen door militaire of wetenschappelijke overmacht; anders worden de punten aan het einde geteld.',
    scoringHelp:
      'Tel op: burgergebouwen (blauw), wetenschappelijke (groen), commerciële (geel), gilden, wonderen, vooruitgangsfiches, 1 punt per 3 munten en de punten van het militaire spoor.',
    variants:
      'Een militaire of wetenschappelijke overwinning beëindigt het spel meteen: noteer die bij het afsluiten van het spel. Met de uitbreiding Pantheon: Grote Tempels vervangen de gilden en leveren 5, 12 of 21 punten op voor 1, 2 of 3 tempels; Aphrodite is 9 punten waard, Astarte 1 per munt die op haar kaart ligt. Met de uitbreiding Agora: elke Kamer van de Senaat die je beheerst is 1 tot 3 punten waard; wie ze alle zes beheerst, wint meteen.',
  },
  '7-wonders': {
    name: '7 Wonders',
    summary: 'Je ontwikkelt je beschaving over drie tijdperken door kaarten te kiezen. Alles wordt aan het einde van het spel geteld.',
    scoringHelp:
      'Tel zeven categorieën op: wonder, schatkist (1 punt per 3 munten), militair (fiches), burgergebouwen (blauw), commerciële (geel), wetenschap (groen: elk symbool in het kwadraat per soort, plus 7 per set van de drie symbolen) en gilden (paars).',
  },
  'aventuriers-du-rail': {
    name: 'Ticket to Ride',
    summary:
      'Je neemt wagons om steden te verbinden en je bestemmingskaarten te voltooien. Het spel eindigt wanneer een speler bijna geen wagons meer heeft.',
    scoringHelp:
      'Elke route is waard volgens haar lengte: 1, 2, 4, 7, 10 of 15 punten voor 1 tot 6 wagons. Aan het einde levert een voltooide bestemmingskaart haar waarde op, een mislukte kost die waarde. De langste doorlopende route levert 10 op.',
    tieBreak:
      'Bij gelijkspel wint wie de meeste bestemmingskaarten heeft voltooid, daarna wie de langste route heeft; blijft het gelijk, dan wordt de overwinning gedeeld.',
  },
  azul: {
    name: 'Azul',
    summary:
      'Je neemt tegels om je muur te versieren. Elke gelegde tegel levert punten op volgens zijn buren. Het spel eindigt na de ronde waarin een speler een rij voltooit.',
    scoringHelp:
      'Een losse tegel is 1 waard; tel anders de verbonden tegels in de rij en in de kolom. Tegels op de vloer kosten −1, −1, −2, −2, −2, −3, −3, maar het totaal zakt nooit onder 0. Aan het einde: 2 per rij, 7 per kolom, 10 per volledige kleur.',
    tieBreak: 'Bij gelijkspel wint wie de meeste rijen van zijn muur heeft voltooid; blijft het gelijk, dan wordt de overwinning gedeeld.',
  },
  belote: {
    name: 'Belote',
    summary:
      'Slagenspel met 32 kaarten, vaak in twee teams van twee. Wie troef kiest, moet meer punten halen dan de tegenstanders. Het eerste team met 1.000 punten wint.',
    scoringHelp:
      'Een spel is 162 punten waard (dix de der inbegrepen), plus 20 voor belote-rebelote. Haalt de nemer minder dan de verdediging, dan is hij „dedans”: de verdediging scoort de 162 punten. Capot (alle slagen): 252 punten. Bij een gelijkspel 81-81 (litige) krijgt de verdediging haar punten en gaan die van de nemer naar het team dat het volgende spel wint. Roem (drie op rij 20, vier op rij 50, vijf op rij 100, vier gelijke 100 tot 200) telt mee om de verdediging te verslaan.',
    variants:
      'Velen spelen tot 501 punten in plaats van 1.000. Niet elke tafel speelt met roem; vier zevens of vier achten tellen niet. De Franse belotebond speelt de klassieke belote zonder roem.',
  },
  briscola: {
    name: 'Briscola',
    summary:
      'Italiaans slagenspel met 40 kaarten en een troefkleur, de briscola, zonder plicht om te bekennen. Er zitten 120 punten in het spel: wie er minstens 61 haalt, wint de ronde. Wie als eerste 3 rondes wint, wint het spel.',
    scoringHelp:
      'Tel aan het einde van de ronde je slagen: aas 11, drie 10, heer 4, ruiter 3, boer 2, de andere 0. Voer 1 in voor de winnaar en 0 voor de anderen; bij 60 gelijk scoort niemand.',
    variants:
      'Met 4 of 6 speel je in twee teams: zet „Teamspel” aan in de spelinstellingen. Voor een kort spel zet je het doel op 2. Met Franse kaarten vervangt de vrouw de ruiter.',
  },
  burraco: {
    name: 'Burraco',
    summary:
      'Italiaanse neef van canasta: in teams leg je kaarten van dezelfde waarde en reeksen neer, en een combinatie van minstens zeven kaarten is een burraco. Wie zijn hand leeg heeft, pakt een pozzetto, een tweede hand van elf kaarten. Het spel eindigt wanneer een team boven 2.000 punten komt; het hoogste totaal wint.',
    scoringHelp:
      'Tel de neergelegde kaarten op en trek de kaarten in de hand eraf: joker 30, twee 20, aas 15, acht tot en met heer 10, drie tot en met zeven 5. Daarna +200 per zuivere burraco, +150 per halfzuivere burraco, +100 per burraco waarin een joker of een twee een kaart vervangt, +100 voor het team dat uitgaat, −100 voor een team dat zijn pozzetto niet heeft gepakt (0 als geen van beide teams het deed). Een ronde kan dus negatief zijn.',
    variants:
      'Een burraco is halfzuiver met zeven natuurlijke kaarten op rij en een joker of een twee aan het eind, of met zeven kaarten van dezelfde waarde en een joker of een twee. Toernooien spelen een vast aantal rondes, zonder puntendoel. Met 2 spelers tel je hetzelfde.',
  },
  cabanga: {
    name: 'Cabanga',
    summary:
      'Je speelt je hand leeg door kaarten in de gaten tussen de gelegde waarden te spelen; wie een gat opent, laat de anderen kaarten aan hem doorschuiven. Het spel eindigt wanneer een speler 18 bereikt.',
    scoringHelp:
      'Elke kaart die je nog in handen hebt kost 1 punt (waarden 1–3 en 16–18), 2 punten (4–6 en 13–15) of 3 punten (7–12). Het laagste totaal wint.',
  },
  canasta: {
    name: 'Canasta',
    summary:
      'Combinatiespel in teams, met twee kaartspellen en vier jokers: je legt kaarten van dezelfde waarde neer, en zeven bij elkaar vormen een canasta. Je hebt er minstens één nodig om uit te gaan. Het spel eindigt wanneer een team 5.000 punten bereikt; het hoogste totaal wint.',
    scoringHelp:
      'Tel de neergelegde kaarten op en trek de kaarten in de hand eraf: joker 50, aas en twee 20, acht tot en met heer 10, de andere 5. Daarna +500 per zuivere canasta, +300 per canasta met een joker of een twee, +100 voor wie uitgaat (+200 als de hele hand in één keer op tafel komt) en +100 per rode drie (800 voor alle vier). Een team dat niets heeft neergelegd, trekt zijn rode drieën af.',
    variants:
      'Met 2 of 3 speelt iedereen voor zichzelf: zet „Teamspel” uit in de spelinstellingen. De eerste combinaties moeten minstens 50 punten waard zijn, 90 vanaf een totaal van 1.500 en 120 vanaf 3.000. Een team met een negatief totaal heeft aan 15 punten genoeg. Moderne Amerikaanse canasta telt anders en gaat tot 8.500 punten.',
  },
  carcassonne: {
    name: 'Carcassonne',
    summary:
      'Je legt tegels om wegen, steden en kloosters te vormen, en plaatst er je horigen op. Punten worden tijdens het spel gescoord en aan het einde, als de tegels op zijn.',
    scoringHelp:
      'Voltooide weg: 1 punt per tegel. Voltooide stad: 2 per tegel en 2 per wapenschild. Omringd klooster: 9. Aan het einde zijn onvoltooide elementen 1 per tegel (en per wapenschild) waard; elke voltooide stad levert 3 op voor de boeren die de weide beheersen.',
  },
  cartographers: {
    name: 'Cartographers',
    summary: 'Je tekent een kaart in vier seizoenen; elk seizoen leveren twee doelen punten op.',
    scoringHelp:
      'Scoor aan het einde van elk seizoen de twee doelen van dat seizoen, tel je munten erbij en trek 1 af per leeg vakje naast een monster. Voer dat totaal in als ronde van het seizoen.',
  },
  catan: {
    name: 'Catan',
    summary:
      'Je verzamelt grondstoffen om wegen, dorpen en steden te bouwen. Wie als eerste tijdens zijn beurt 10 overwinningspunten heeft, wint meteen.',
    scoringHelp:
      'Dorp 1 punt, stad 2, langste handelsroute 2, grootste riddermacht 2, overwinningspuntkaart 1. Voer ieders totaal elke ronde in, of alleen aan het einde.',
  },
  'chateau-combo': {
    name: 'Château Combo',
    summary:
      'Je werft personages om een kasteel van 3 × 3 kaarten te bouwen waarvan de effecten elkaar versterken. Alles wordt aan het einde geteld.',
    scoringHelp:
      'Elke kaart in je kasteel levert de punten op die haar effect aangeeft (volgens haar positie, haar buren, de wapenschilden…). Een gedekte kaart levert niets op. Tel ze allemaal op, plus 1 punt per overgebleven sleutel.',
  },
  chinchon: {
    name: 'Chinchón',
    summary:
      'Spaans kaartspel: je ruilt je zeven kaarten één voor één om sets en reeksen te vormen, en sluit zodra je weinig punten in je hand hebt. Het spel eindigt wanneer iemand boven 100 punten komt; het laagste totaal wint.',
    scoringHelp:
      'Iedereen scoort de waarde van de kaarten die hij niet heeft gecombineerd; in het Spaanse spel van 40 kaarten is de boer 8 waard, de ruiter 9 en de heer 10. Wie sluit met alle zeven kaarten gecombineerd, trekt 10 punten af: voer −10 in. Behalve dan mogen de anderen hun overgebleven kaarten bij de combinaties van de sluiter aanleggen voor ze tellen.',
    variants:
      'Aan veel tafels wint een chinchón, zeven opeenvolgende kaarten van één kleur, meteen het spel, wat de stand ook is. Vaak ligt ook uit wie boven 100 komt, en spelen de anderen door: haal dan het doel weg en beëindig het spel zelf.',
  },
  codenames: {
    name: 'Codenames',
    summary: 'Twee teams: de spymaster van elk team laat zijn woorden raden met telkens één enkele hint, zonder op de sluipmoordenaar uit te komen.',
    scoringHelp: 'Het spel telt geen punten: tik op het team dat de ronde wint, en speel het gewenste aantal rondes.',
  },
  coinche: {
    name: 'Coinche',
    summary:
      'Belote met bieden, in twee teams van twee. De teams bieden een contract (van 80 tot 180, of capot); het team dat het haalt, moet het ook maken. Het eerste team dat het afgesproken totaal bereikt, wint.',
    scoringHelp:
      'Contract gemaakt: het team scoort de waarde van het contract plus de behaalde punten; de verdediging scoort haar punten. Een gehaalde capot, aangekondigd of niet, telt standaard alleen 250; de spelregels kunnen de behaalde punten toevoegen. Contract mislukt: de verdediging scoort 160 plus de waarde van het contract. Bij coinche worden de punten verdubbeld; bij surcoinche verviervoudigd. Roem (drie op rij 20, vier op rij 50, vijf op rij 100, vier gelijke 100 tot 200) telt mee voor het contract, en het team moet ook meer halen dan de verdediging; standaard wordt roem niet verdubbeld.',
    variants:
      'Het doel verschilt per tafel: 1.000, 1.500 of 2.000 punten. De telling ook: sommige tafels scoren alleen het bod (zonder de behaalde punten), of tellen de coinche anders. Sommige tafels spelen ook Zonder Troef en Alles Troef. Zo telt de Franse belotebond: gecoincheerd contract voor 160, roem vermenigvuldigd en voor de winnaar, capot voor 250 plus het bod, scores afgerond op tientallen.',
  },
  'crack-list': {
    name: 'Crack List',
    summary:
      'Categorieënspel met kaarten: je legt een letterkaart en noemt binnen 20 seconden een woord uit het thema. Wie als eerste zijn hand leeg heeft, wint de ronde.',
    scoringHelp: 'Het spel telt geen punten: voer 1 punt in voor de winnaar van elke ronde.',
    variants: 'De bronnen verschillen over het einde: 3 rondes (de meeste gewonnen rondes) of wie als eerste 3 rondes wint.',
  },
  'dame-de-pique': {
    name: 'Hartenjagen',
    summary: 'Slagenspel waarin je harten en schoppenvrouw ontwijkt. Het spel eindigt wanneer iemand 100 punten bereikt; het laagste totaal wint.',
    scoringHelp:
      'Elke gepakte harten is 1 punt, schoppenvrouw 13. Pakt een speler alle harten en de vrouw (hij „schiet de maan”), dan scoort hij 0 en alle anderen 26 of, aan sommige tafels, trekt hij 26 af van zijn totaal.',
    variants:
      'Kies in de spelvarianten hoe de maan telt: +26 voor elke andere speler of −26 voor wie het doet. De doorgeefrichting en wanneer harten mogen worden uitgekomen verschillen per tafel zonder de telling te veranderen. Met 3 of 5 spelers gaan er een paar lage kaarten uit om het spel te verdelen. Sommige tafels trekken 10 punten af bij wie ruitenboer pakt.',
  },
  darts: {
    name: 'Darts',
    summary:
      'Iedereen gooit per beurt drie pijlen op het bord en trekt hun punten af van een startscore, meestal 501. Wie als eerste precies op 0 uitkomt, wint.',
    scoringHelp:
      'Een vak telt zijn getal, dubbel op de buitenste ring, triple op de middelste ring. De bull telt 25, het midden 50. De laatste pijl moet in een dubbel of het midden landen: een beurt die onder 0 gaat, 1 overlaat of zonder dubbel op 0 uitkomt, telt niet.',
    variants:
      'Er wordt ook vanaf 301 of 701 gespeeld. Sommige tafels laten beginnen op een dubbel, of laten met elke pijl uitgooien, of met een dubbel of een triple („master out”).',
  },
  dekal: {
    name: 'Dékal',
    summary: 'Je bouwt een raster van 4 × 4 kaarten door elke beurt een kaart in te schuiven. Alles wordt aan het einde geteld.',
    scoringHelp:
      'Alle aangrenzende kaarten (naast elkaar, niet diagonaal) met dezelfde waarde heffen elkaar op; tel de overige kaarten op. Het laagste totaal wint.',
    tieBreak: 'Bij gelijkspel wint wie de minste kaarten overheeft; blijft het gelijk, dan wordt de overwinning gedeeld.',
    variants: 'Voor een langer spel speel je rondes tot een speler 100 bereikt.',
  },
  dixit: {
    name: 'Dixit',
    summary:
      'De verteller geeft een hint bij een illustratiekaart; de anderen leggen een passende kaart, daarna stemt iedereen. Het spel eindigt wanneer een speler 30 punten bereikt.',
    scoringHelp:
      'Als iedereen of niemand de kaart van de verteller vindt: de verteller scoort 0, de anderen 2. Anders: de verteller en wie de kaart vond scoren 3. Iedereen (behalve de verteller) scoort ook 1 per stem op zijn kaart.',
  },
  dominion: {
    name: 'Dominion',
    summary:
      'Je bouwt je deck door tijdens het spel kaarten te kopen. Het spel eindigt wanneer de provincies of drie stapels op zijn; alles wordt aan het einde geteld.',
    scoringHelp:
      'Tel de overwinningskaarten in je deck: landgoed 1, hertogdom 3, provincie 6. Elke vloek is −1. Sommige koninkrijkkaarten leveren ook punten op (tuinen…).',
  },
  doppelkopf: {
    name: 'Doppelkopf',
    summary:
      'Duits slagenspel met 48 kaarten: de twee spelers met een klaverenvrouw spelen samen, en de anderen ontdekken dat pas tijdens het spel. Je speelt het afgesproken aantal rondes; het hoogste totaal wint.',
    scoringHelp:
      'De winnaars scoren de waarde van de ronde, de verliezers hetzelfde als negatieve score: samen is het altijd 0. Tel 1 voor het spel, 1 extra als het team zonder klaverenvrouwen wint, 2 per aankondiging Re of Contra (Kontra), 1 voor elke grens die de verliezers niet halen (90, 60, 30, geen slag) en 1 per aangekondigde grens. Bonussen (vos, Charlie, Doppelkopf) zijn elk 1 waard, behalve bij een solo. Alleen tegen drie wint of verliest de solist het drievoudige.',
    variants:
      'Met 5 spelers slaat de gever de ronde over en scoort hij 0. In toernooien speel je 24 rondes, met één verplichte solo per speler. Veel tafels hebben eigen regels: spreek ze af voor je begint. De spelvarianten voegen bockrondes toe, die dubbel tellen.',
  },
  'duck-and-cover': {
    name: 'Duck & Cover',
    summary: 'Je verplaatst de omgeroepen eenden om een kaart te bedekken of ernaast te duiken. Drie rondes.',
    scoringHelp:
      'Tel de zichtbare spatten (1 tot 5) van je stapels op. Eindig je de ronde met maar één stapel, dan wordt dat totaal negatief. Het laagste totaal na 3 rondes wint.',
    tieBreak:
      'Bij gelijkspel wint wie aan het einde van de 3e ronde de minste zichtbare kaarten heeft; blijft het gelijk, dan wordt de overwinning gedeeld.',
    variants: 'Varianten Competitie, Druk (negatieve punten verdubbeld in de 3e ronde), Coöperatief.',
  },
  'flip-7': {
    name: 'Flip 7',
    summary:
      'Spel van stoppen of doorgaan: je draait kaarten één voor één om, maar een dubbele kaart laat je alles verliezen. Het spel eindigt na de ronde waarin iemand 200 punten bereikt.',
    scoringHelp:
      'Tel je getalkaarten op, verdubbel als je de ×2 hebt en tel dan de modifiers erbij (+2 tot +10). Zeven verschillende getallen: +15 punten. Een dubbele: 0 voor de ronde.',
  },
  gwent: {
    name: 'Gwent',
    summary:
      'Duel op drie rijen met een hand van tien kaarten voor het hele spel; je past om de ronde te stoppen. Twee gewonnen rondes winnen het spel.',
    scoringHelp: 'De ronde gaat naar wie de hoogste som aan kracht op tafel heeft: voer 1 punt voor hem in.',
  },
  harmonies: {
    name: 'Harmonies',
    summary:
      'Je vormt landschappen met gekleurde fiches om er dieren te huisvesten. Het spel eindigt wanneer de voorraad op is of een bord bijna vol is; alles wordt aan het einde geteld.',
    scoringHelp:
      'Tel de punten van je landschappen op (bomen, bergen, velden, gebouwen, water, volgens het spelhulpkaartje) en die van je dierenkaarten.',
    variants:
      'Met de uitbreiding Crescendo: elk voltooid Heiligdom levert 3 punten op per aangrenzend fiche in een van zijn twee kleuren; elk Fluisterblokje 2 punten alleen op zijn vak, 5 met een dierenblokje.',
  },
  jungo: {
    name: 'Jungo',
    summary:
      'Je ordent je hand nooit opnieuw; je verslaat de gelegde combinatie met kaarten die naast elkaar in je hand zitten. Wie als eerste zijn hand leeg heeft, wint de ronde.',
    scoringHelp: 'Het spel telt geen punten: voer 1 punt in voor de winnaar van elke ronde.',
    variants: 'Zonder punten wint wie als eerste zijn hand leeg heeft het spel.',
  },
  kingdomino: {
    name: 'Kingdomino',
    summary: 'Je bouwt een koninkrijk van 5 × 5 vakken met dominostenen. Alles wordt aan het einde van het spel geteld.',
    scoringHelp:
      'Vermenigvuldig voor elk gebied (verbonden vakken van hetzelfde terrein) het aantal vakken met het aantal kronen; een gebied zonder kroon is 0 waard. Tel al je gebieden op.',
    variants: 'Gevorderde regels: +10 als het kasteel in het midden staat, +5 als het koninkrijk volledig is.',
  },
  klaverjas: {
    name: 'Klaverjassen',
    summary:
      'Slagenspel met 32 kaarten in twee teams van twee: wie troef maakt, moet meer dan de helft van de punten halen. Je speelt 16 rondes; het hoogste totaal wint.',
    scoringHelp:
      'Een ronde is 162 punten waard, waarvan 10 voor de laatste slag, plus roem: driekaart 20, vierkaart 50, stuk 20, vier gelijke kaarten 100 (boeren 200 aan veel tafels), en 100 voor een pit van het team dat troef maakte. Haalt dat team niet meer dan het andere, dan is het nat: het scoort 0 en de tegenstanders krijgen alles, ook de roem.',
    variants:
      'Sommige tafels spelen tot 1.500 punten in plaats van 16 rondes: stel het doel in en haal het aantal rondes weg. Wordt er gekraakt, dan krijgt de winnaar alle punten van de ronde, verdubbeld. In de spelvarianten kies je of vier boeren 100 of 200 waard zijn, of kraken ook de roem vermenigvuldigt en of een tegenpit 100 oplevert.',
  },
  'le-baron': {
    name: 'Le Baron',
    summary:
      'Je legt je kaarten in vijf rijen; de zesde kaart, of de zesde kop van dezelfde kleur, laat je de rij pakken. Alles wordt aan het einde geteld.',
    scoringHelp: '1 strafpunt per gepakte hornkop (Baron-kaarten zijn er 6 waard). Het laagste totaal wint.',
    variants: 'Variant: de koppen tellen positief en het hoogste totaal wint.',
  },
  'les-cinq-rois': {
    name: 'Les Cinq Rois',
    summary:
      'Rummy met vijf kleuren: de hand groeit elk spel met één kaart (van 3 tot 13 kaarten) en de jokerkaart verandert. Elf spellen in totaal.',
    scoringHelp:
      'Wie alles uitlegt, scoort 0. De anderen tellen hun resterende kaarten: 3 tot 10 op hun waarde, boer 11, vrouw 12, heer 13, joker van het spel 20, joker 50.',
    variants: 'Snel spel: begin bij een later spel.',
  },
  'level-8': {
    name: 'Level 8',
    summary: 'Je moet acht opgelegde combinaties maken, de een na de ander. Wie als eerste level 8 voltooit, wint.',
    scoringHelp: 'Je score is je level. Elke ronde: +2 voor wie zijn hand leeg speelt, +1 voor wie zijn combinatie heeft uitgelegd, anders 0.',
  },
  ligretto: {
    name: 'Ligretto',
    summary:
      'Snelheidsspel: iedereen legt tegelijk kaarten in het midden, in reeksen per kleur. De ronde eindigt wanneer een speler zijn Ligretto-stapel leeg heeft.',
    scoringHelp: 'Elke kaart in het midden levert 1 punt op; elke kaart die nog in je Ligretto-stapel ligt kost 2.',
  },
  'love-letter': {
    name: 'Love Letter',
    summary:
      'Iedereen heeft maar één kaart in handen: je trekt er een, speelt er een, en schakelt je rivalen uit. Wie als laatste overblijft, of de hoogste kaart heeft, wint de ronde.',
    scoringHelp:
      'De winnaar van de ronde krijgt een gunstfiche (voer 1 punt in). In de editie van 2019 levert de Spionne één fiche extra op voor de enige speler die haar heeft gespeeld of afgelegd.',
    variants: 'Te verzamelen fiches volgens het aantal spelers: 6 bij 2, 5 bij 3, 4 bij 4, 3 bij 5 of 6.',
  },
  'maudit-mot-dit': {
    name: 'Maudit Mot Dit',
    summary: 'Je laat een woord raden met een exact aantal hints van één woord. Iedereen laat twee keer raden.',
    scoringHelp:
      'Precies geraden bij het aangekondigde aantal hints: de rader en de hintgever scoren elk dat aantal. Eerder geraden: alleen de rader scoort. Aan het einde: Pech −1 en Vloek −4.',
  },
  rami: {
    name: 'Rummy',
    summary:
      'Combinatiespel met twee kaartspellen: je legt sets en reeksen neer om als eerste je hand leeg te spelen, en dat beëindigt de ronde. Het spel eindigt wanneer iemand 1.000 punten bereikt; het laagste totaal wint.',
    scoringHelp:
      'Wie zijn hand leeg heeft, scoort 0. De anderen tellen de kaarten die ze over hebben: twee tot en met tien hun waarde, plaatjes 10, een aas 11, een joker 20.',
    variants:
      'Aan sommige tafels scoort wie nog niets heeft neergelegd 100, verdubbelt een hand die in één keer op tafel komt de punten van de anderen, en telt een joker 25 of 50. Ook het doel verschilt: pas het vóór het spel aan, of spreek een aantal rondes af.',
  },
  scopa: {
    name: 'Scopa',
    summary:
      'Italiaans kaartspel: met een kaart uit je hand pak je een kaart van dezelfde waarde van tafel, of meerdere die samen zoveel waard zijn. De tafel in één keer leegmaken is een scopa. Het spel eindigt wanneer iemand 11 punten bereikt; het hoogste totaal wint.',
    scoringHelp:
      'Elke ronde: 1 punt per scopa, 1 voor de meeste kaarten, 1 voor de meeste munten (of ruiten), 1 voor de munten 7 en 1 voor de beste primiera. Bij een gelijke stand krijgt niemand het punt. Primiera: tel je beste kaart van elke kleur op (7: 21, 6: 18, aas: 16, 5: 15, 4: 14, 3: 13, 2: 12, plaatje: 10). Voor de primiera heb je een kaart van elke kleur nodig. De laatste kaarten van de ronde pakken is geen scopa.',
    variants:
      'Met 4 of 6 speel je in twee teams: zet „Teamspel” aan in de spelinstellingen. Sommige tafels spelen tot 16 of 21 punten. Staat het op het einde gelijk, dan speel je nog een ronde.',
  },
  skat: {
    name: 'Skat',
    summary:
      'Het grote Duitse slagenspel, met 32 kaarten: na het bieden speelt één speler alleen een contract tegen de andere twee. Je speelt het afgesproken aantal rondes; het hoogste totaal wint.',
    scoringHelp:
      'Alleen de alleenspeler scoort. Waarde van het contract: ruiten 9, harten 10, schoppen 11, klaveren 12 of grand 24, maal het aantal matadors (hoogste troeven op rij, in bezit of afwezig) plus 1, en nog 1 voor elk van deze: hand, Schneider (hooguit 30 punten voor de verliezers), capot (Schwarz) en de aankondiging ervan. Null (geen slag halen): 23, hand 35, open 46, open hand 59. Contract verloren: het dubbele gaat eraf.',
    variants:
      'Met 4 spelers slaat de gever de ronde over en scoort hij 0. In toernooien speel je 48 rondes met 4 en 36 met 3. Er is geen doel: spreek het aantal rondes vooraf af, of stop wanneer je wilt. De spelvarianten voegen contra en de toernooipunten toe. Een Ramsch vul je met de hand in.',
  },
  sueca: {
    name: 'Sueca',
    summary:
      'Het meest gespeelde kaartspel van Portugal, met 40 kaarten en twee teams van twee: haal meer dan 60 van de 120 punten in het spel. Het eerste team met 4 winstpunten wint.',
    scoringHelp:
      'Tel je slagen: aas 11, zeven 10, heer 4, boer 3, vrouw 2, de andere 0. Het team boven 60 krijgt 1 winstpunt, 2 vanaf 91 punten, 4 als het alle slagen haalt. Bij 60 gelijk scoort niemand, en is de volgende ronde 1 winstpunt meer waard.',
  },
  triominos: {
    name: 'Triominos',
    summary:
      'Domino in driehoeken: leg je stenen zo dat de cijfers aan gedeelde kanten overeenkomen. Met 2 spelers neemt iedereen 9 stenen, met 3 of 4 spelers 7. Vaak speel je meerdere rondes, tot 400 punten.',
    scoringHelp:
      'Elke gelegde steen levert de som van zijn drie cijfers op; brug +40, zeshoek +50, dubbele zeshoek +60, driedubbele zeshoek +70. Elke gepakte steen kost 5 punten, en 10 extra als je na 3 keer pakken nog steeds niet kunt leggen; is de pot leeg, dan pas je zonder straf. Wie zijn rekje leeg speelt, krijgt 25 punten plus de cijfers op de rekjes van de anderen; zit het spel vast, dan trekt iedereen de cijfers van zijn eigen stenen af. Noteer aan het einde van de ronde ieders totaal.',
    variants: 'De eerste steen en sommige bonussen verschillen per editie (Classic, Deluxe, familie). Zonder doelscore beslist één ronde wie wint.',
  },
  'uno-flip': {
    name: 'Uno Flip',
    summary:
      'Uno met twee kanten: de Flip-kaart draait alle kaarten om, van de lichte naar de veel hardere donkere kant. Wie als eerste 500 punten heeft, wint.',
    scoringHelp:
      'De winnaar van de ronde scoort de kaarten die de anderen nog hebben, geteld op de kant waarop de ronde eindigde. Lichte kant: cijfers op hun waarde, +1 10, Keer om, Sla over en Flip 20, joker 40, joker +2 50. Donkere kant: +5, Keer om en Flip 20, Iedereen slaat over 30, joker 40, joker pak kleur 60.',
    variants:
      'Variant uit de regels: iedereen telt de kaarten in zijn eigen hand, en als iemand 500 punten haalt, wint het laagste totaal (kies „Laagste score wint”).',
  },
  'uno-no-mercy': {
    name: 'Uno No Mercy',
    summary:
      'Uno zonder genade: +6- en +10-kaarten, straffen die optellen, 7 om handen te ruilen en 0 om ze door te geven. Wie 25 kaarten in de hand heeft, ligt eruit.',
    scoringHelp:
      'De regels tellen geen punten: de ronde gaat naar wie als eerste geen kaarten meer heeft, of naar de laatste die nog meedoet. Noteer 1 punt per gewonnen ronde.',
    variants:
      'Sommige tafels tellen de kaarten van de verliezers, zoals bij Uno. Een zachter spel laat het uitvallen bij 25 kaarten weg. Afhankelijk van de editie spelen 2 tot 6 of 2 tot 8 spelers.',
  },
  kems: {
    name: 'Kemps',
    summary:
      'Kaartspel in teams: iedereen probeert vier kaarten van dezelfde waarde te verzamelen en laat het zijn partner weten met een vooraf afgesproken geheim teken. De partner roept „Kems”; tegenstanders die het teken zagen, roepen „Contra-Kems”.',
    scoringHelp:
      'Een juiste Kems of Contra-Kems geeft 1 punt aan het team dat hem roept, een dubbele Kems (beide partners hebben vier gelijke) 2 punten. Een verkeerde roep geeft 1 punt aan de tegenstanders.',
    variants:
      'Er is geen officieel doel: 5 punten passen bij een eerste partij. Met 6 of 8 spelers speel je in 3 of 4 teams. Variant KEMPS: het team dat een ronde verliest krijgt een letter, en wie als eerste KEMPS schrijft, verliest (kies „Laagste score wint” met het doel 5). Sommige tafels geven 2 punten voor een Kems en 4 voor een dubbele Kems.',
  },
  manille: {
    name: 'Manille',
    summary:
      'Slagenspel met 32 kaarten in twee teams van twee, waarin de tien, de manille, de hoogste kaart is. Elk spel is 68 punten waard; alleen het team met meer dan 34 scoort.',
    scoringHelp:
      'Tien 5, aas 4, heer 3, vrouw 2, boer 1, plus 1 punt per slag: 68 per spel. Het winnende team krijgt zijn punten boven 34 (42 tegen 26: 8 punten), verdubbeld zonder troef. Bij 34-34 telt het spel niet.',
    variants:
      'Er is geen officieel doel: kies er vóór de partij een in de spelinstellingen. Manille wordt stil, sprekend of coinchée gespeeld; de contracten van de coinchée worden niet door de rekenhulp verwerkt. Contra en recontra zet je aan in de spelvarianten.',
  },
  'mille-bornes': {
    name: 'Mille Bornes',
    summary:
      'Autorace met kaarten: leg kilometers om precies 1000 te halen, rem de tegenstanders af (stop, lekke band…) en bescherm jezelf met beschermingskaarten. Het spel duurt meerdere rondes, tot 5.000 punten.',
    scoringHelp:
      'Elke ronde: 1 punt per km, 100 per beschermingskaart (+300 voor alle vier) en 300 per coup fourré. Wie 1000 km haalt, krijgt 400 extra, +300 voor een vertraagde actie (stapel op), +300 voor een veilige rit (geen 200-km-kaart) en +500 voor een shutout (de tegenstanders hebben geen km).',
    variants: 'Met 4 speel je vaak in twee teams van twee, met 6 in drie teams: zet „Teamspel” aan in de spelinstellingen.',
  },
  'mille-sabords': {
    name: 'Mille Sabords',
    summary:
      'Piratendobbelspel: je gooit opnieuw zolang je durft, maar drie doodskoppen laten je alles verliezen. Zodra een speler 6.000 punten bereikt, spelen de anderen nog een laatste ronde.',
    scoringHelp:
      'Combinaties van gelijke zijden: 3 = 100, 4 = 200, 5 = 500, 6 = 1.000, 7 = 2.000, 8 = 4.000. Elke diamant en elke munt is 100 extra. Volle schatkist (alle dobbelstenen scoren): +500. De getrokken kaart verandert de beurt (piraat ×2, doodskoppeneiland…).',
  },
  mito: {
    name: 'Mito',
    summary: 'Aflegspel waarin valsspelen mag, onder het oog van de Bewaker. Je speelt evenveel rondes als er spelers zijn.',
    scoringHelp:
      'Wanneer een speler zijn hand leeg heeft, tellen de anderen hun kaarten: 1 punt per grijze kaart, 5 per actiekaart, 10 per Mito. Het laagste totaal wint.',
  },
  moustache: {
    name: 'Moustache',
    summary: 'Slagenspel met teams die elke ronde worden geloot; elke ronde komt er een regel bij. Vier rondes, één individuele winnaar.',
    scoringHelp:
      'Het team met de meeste sterren wint de ronde, en elk teamlid trekt een Beker-fiche: voer de waarde van het fiche in. De hoogste som na 4 rondes wint.',
  },
  'mouton-mouton': {
    name: 'Mouton-Mouton',
    summary: 'Partners maken tegelijk dezelfde zin af en moeten hetzelfde woord zeggen.',
    scoringHelp:
      'Elke overeenkomst levert een kaart op; je kunt je kaarten veiligstellen of doorgaan, en een misser kost de kaarten die niet veilig zijn. Voer de gewonnen kaarten per team in.',
    variants: 'Snelle versie: het eerste team met 7 kaarten wint.',
  },
  odin: {
    name: 'Odin',
    summary:
      'Aflegspel: je legt een hogere waarde dan die op tafel, en neemt daarna een van de gelegde kaarten terug. Het spel eindigt na de ronde waarin een speler 15 bereikt.',
    scoringHelp: 'Wie zijn hand leeg speelt, scoort 0; de anderen scoren 1 punt per resterende kaart. Het laagste totaal wint.',
    variants: 'Het doel kan 10, 20 of meer zijn, of één enkele ronde.',
  },
  papayoo: {
    name: 'Papayoo',
    summary:
      'Slagenspel waarin je vermijdt punten te pakken. Een speciale kleur, de Payoo, telt punten, en een gelote 7 is erg duur. Het laagste totaal wint. Het aantal rondes spreek je vooraf af.',
    scoringHelp:
      'Elke gepakte Payoo is zijn waarde waard (1 tot 20). De 7 van de voor de ronde gelote kleur (de Papayoo) is 40 punten. Een ronde verdeelt in totaal 250 punten. Komt een ronde niet op 250, dan is er verkeerd geteld.',
    variants:
      'Een partij van 4 rondes duurt ongeveer 30 minuten: stel het aantal rondes in bij de start van de partij. Met 7 of 8 spelers gaan de vier „1”-kaarten eruit vóór het delen.',
  },
  'pili-pili': {
    name: 'Pili Pili',
    summary:
      'Slagenspel: iedereen voorspelt hoeveel slagen hij haalt, daarna worden de kaarten van 1 tot 55 gespeeld. Het spel eindigt wanneer een speler 7 Pili’s heeft.',
    scoringHelp: 'Elke slag verschil met je voorspelling kost 1 Pili. De minste Pili’s wint.',
  },
  presages: {
    name: 'Présages',
    summary:
      'Slagenspel in teams met kaarten met krachten. De ronde gaat naar het team waarvan een lid een beurt met één enkele kaart eindigt; twee gewonnen rondes winnen het spel.',
    scoringHelp: 'Het spel telt geen punten: voer 1 punt in voor de winnaar van elke ronde.',
  },
  punto: {
    name: 'Punto',
    summary:
      'Je legt kaarten naast een andere of op een lagere kaart om je eigen kaarten op een rij te krijgen. De eerste volledige rij wint de ronde; twee gewonnen rondes winnen het spel.',
    scoringHelp: 'Het spel telt geen punten: voer 1 punt in voor de winnaar van elke ronde.',
  },
  babyfoot: {
    name: 'Tafelvoetbal',
    summary:
      'Twee kanten, alleen of met twee, bewegen hun stangen met spelers om de bal in het doel van de tegenpartij te krijgen. De wedstrijden volgen elkaar op; de rangschikking telt de gewonnen wedstrijden.',
    scoringHelp:
      'Elke goal telt 1. De wedstrijd gaat naar de kant die als eerste het gekozen aantal goals haalt: 5 in internationale wedstrijden, waar je vaak drie sets moet winnen, in cafés vaak 10 of 11. In kroegen gelden soms huisregels, te kiezen in de spelregels: de demi (een doelpunt vanaf de middenvelders) kan in de wacht blijven tot het volgende doelpunt of bestraft worden, en de gamelle (een bal die in het doel gaat en er weer uit komt) kost het team dat haar ondergaat een punt.',
  },
  'ping-pong': {
    name: 'Tafeltennis',
    summary:
      'Twee spelers slaan het balletje over het net naar elkaar. De wedstrijden volgen elkaar op; de rangschikking telt de gewonnen wedstrijden.',
    scoringHelp:
      'Een game wint wie 11 punten haalt met 2 punten voorsprong. De opslag wisselt elke 2 punten, en vanaf 10–10 na elk punt. Een wedstrijd gaat over 3, 5 of 7 games.',
  },
  petanque: {
    name: 'Jeu de boules',
    summary:
      'Twee teams gooien hun ballen zo dicht mogelijk bij het doelballetje: één tegen één, met twee of met drie. Het eerste team met 13 punten wint.',
    scoringHelp:
      'Per werpronde scoort maar één team: 1 punt per bal die dichter bij het doelballetje ligt dan de beste bal van de tegenpartij, hoogstens 6, één tegen één 3. Gaat het doelballetje uit het spel en heeft maar één team nog ballen, dan scoort dat 1 punt per nog te spelen bal; anders telt de werpronde niet.',
    variants: 'Sommige toernooien gaan tot 11 punten; het doel stel je in in de spel-editor.',
  },
  molkky: {
    name: 'Mölkky',
    summary: 'Om de beurt gooi je een houten stok naar twaalf genummerde kegels. Wie als eerste precies 50 punten haalt, wint.',
    scoringHelp:
      'Valt er één kegel, dan telt zijn nummer; vallen er meer, dan telt hun aantal. Boven 50 val je terug naar 25. Drie misworpen op rij: de speler ligt eruit en valt terug naar 0. Blijft er maar één speler over, dan wint die met 50 punten.',
    variants: 'Sommige tafels houden de speler met drie misworpen in het spel, alleen terug naar 0. Dat kies je in de spel-editor.',
  },
  palet: {
    name: 'Bretoens palet',
    summary:
      'Gietijzeren schijven worden op een plank gegooid, zo dicht mogelijk bij de meester, de kleine schijf die eerst gegooid wordt. Het eerste team met 12 punten wint.',
    scoringHelp:
      'Per ronde scoort maar één team: 1 punt per schijf die dichter bij de meester ligt dan de beste schijf van de tegenpartij. Een schijf op de meester verslaat alle andere. Bij gelijke afstand scoort niemand.',
    variants: 'In wedstrijden gaan finales tot 15 punten; het doel stel je in in de spel-editor.',
  },
  qwirkle: {
    name: 'Qwirkle',
    summary: 'Je legt tegels in rijen van dezelfde kleur of dezelfde vorm. Het spel eindigt wanneer een speler zijn laatste tegel heeft gelegd.',
    scoringHelp:
      'Elke gevormde of verlengde rij levert 1 punt per tegel op. Een volledige rij van zes tegels (een Qwirkle) is 12 waard. Wie als eerste zijn hand leeg heeft, scoort 6 punten extra.',
  },
  qwixx: {
    name: 'Qwixx',
    summary:
      'Dobbelspel met scoreblokken: je kruist getallen aan in vier gekleurde rijen, altijd van links naar rechts. Het spel eindigt na vier strafvakjes van één speler of twee gesloten rijen.',
    scoringHelp:
      'Per rij geeft het aantal kruisjes de punten: 1, 3, 6, 10, 15, 21, 28… (1 kruisje = 1, 2 = 3, 3 = 6, enz.). Tel de vier rijen op en trek 5 af per strafvakje.',
  },
  rummikub: {
    name: 'Rummikub',
    summary: 'Je legt reeksen en groepen genummerde stenen uit, en herschikt wat al op tafel ligt. Wie als eerste alles uitlegt, wint de ronde.',
    scoringHelp: 'De verliezers scoren de som van hun resterende stenen negatief (joker: 30). De winnaar scoort de som van die strafpunten positief.',
  },
  scrabble: {
    name: 'Scrabble',
    summary:
      'Je vormt woorden op het bord met je letters. Elk woord levert punten op volgens de letters en de premievakjes. Het spel eindigt als de zak leeg is en iemand al zijn letters heeft gelegd, of als niemand meer kan spelen. Het hoogste totaal wint.',
    scoringHelp:
      'Tel de waarde van de letters op; letter- en woordvakjes tellen dubbel of driedubbel, alleen in de beurt waarin je erop legt. Elk gevormd of verlengd woord telt, en de blanco is 0 waard maar profiteert van woordvakjes. Al je zeven letters in één keer leggen: +50. Aan het einde trekt iedereen zijn resterende letters af; wie uit is, telt die van de anderen erbij, behalve als het spel vastloopt.',
    variants:
      'Bij Duplicate Scrabble speelt iedereen met dezelfde letters en zoekt de beste zet. Toernooiregels gebruiken de officiële woordenlijst en bestraffen onterechte uitdagingen.',
  },
  'skull-king': {
    name: 'Skull King',
    summary:
      'Slagenspel in 10 rondes: in ronde N krijgt iedereen N kaarten en voorspelt hoeveel slagen hij haalt. Je moet precies raak voorspellen. Het hoogste totaal wint.',
    scoringHelp:
      'Voorspelling gehaald: 20 punten per voorspelde slag, plus de bonussen (vangsten en speciale kaarten). Voorspelling gemist: −10 per slag verschil. Nulbod: 10 × rondenummer als het lukt, anders dezelfde waarde negatief.',
  },
  skyjo: {
    name: 'Skyjo',
    summary:
      'Iedereen probeert het laagste kaartenraster te hebben. Een ronde eindigt wanneer een speler al zijn kaarten heeft omgedraaid; het spel, wanneer iemand 100 punten bereikt. Het laagste totaal wint.',
    scoringHelp:
      'Tel aan het einde van de ronde de kaarten in je raster op (van −2 tot 12). Drie gelijke kaarten in een kolom worden afgelegd en tellen niet. Heeft wie de ronde beëindigde niet als enige de laagste score (gelijkspel is niet genoeg), dan wordt zijn rondescore verdubbeld als die positief is.',
  },
  'smile-life': {
    name: 'Smile Life',
    summary:
      'Je bouwt je leven op met kaarten (studie, beroep, liefde, kinderen…) terwijl de anderen je valkuilen zetten. Alles wordt aan het einde geteld.',
    scoringHelp: 'Tel de smileys op de kaarten voor je op.',
  },
  'speed-bac': {
    name: 'Speed Bac',
    summary:
      'Mondeling en gelijktijdig categorieënspel: je raakt je letterkaarten kwijt door een woord te noemen bij de omgedraaide thema’s. Het spel eindigt wanneer een speler 40 bereikt.',
    scoringHelp: 'Elke bliksemschicht op de kaarten die je nog in handen hebt, is 1 strafpunt. Het laagste totaal wint.',
    variants: 'Snelle versie: 3 kaarten per speler en doel 20.',
  },
  splendor: {
    name: 'Splendor',
    summary:
      'Je verzamelt edelstenen om ontwikkelingskaarten te kopen en edelen aan te trekken. Zodra een speler 15 prestigepunten bereikt, wordt de ronde afgemaakt.',
    scoringHelp: 'Tel de prestigepunten van je kaarten en je edelen (3 per stuk) op.',
    tieBreak: 'Bij gelijkspel wint wie de minste ontwikkelingskaarten heeft gekocht.',
  },
  tarot: {
    name: 'Frans tarot',
    summary:
      'Slagenspel met 78 kaarten. Elk spel biedt een nemer een contract en speelt tegen de anderen; hij moet een aantal punten halen dat afhangt van zijn bouts. Het spel duurt een afgesproken aantal spellen.',
    scoringHelp:
      'Te halen punten volgens de bouts: 56 (geen), 51 (1), 41 (2), 36 (3). Contractscore = (25 + verschil) × vermenigvuldiger: petite ×1, garde ×2, garde sans ×4, garde contre ×6. Tel petit au bout (10 × vermenigvuldiger) en de poignées (20, 30 of 40) erbij. Elke verdediger betaalt die score aan de nemer, of ontvangt hem als het contract mislukt: de som van de scores van een spel is altijd 0. Slem: +400 aangekondigd en gehaald, +200 onaangekondigd, −200 aangekondigd en mislukt; haalt de verdediging alle slagen, dan krijgt elke verdediger 200 extra. Een halve punt gaat altijd naar de winnende kant.',
    variants:
      'Met 5 spelers roept de nemer een heer en speelt hij met zijn geheime partner, die een derde van het aandeel krijgt (de nemer twee derde). Ligt de gevraagde heer in de hond, dan speelt de nemer alleen.',
  },
  'time-s-up': {
    name: 'Time’s Up!',
    summary: 'Teamspel: je laat bekende personen raden in drie rondes, met dezelfde kaarten. Eerst vrij omschrijven, dan één woord, dan uitbeelden.',
    scoringHelp: 'Elke ronde scoort elk team 1 punt per geraden kaart.',
  },
  'train-mexicain': {
    name: 'Mexican Train',
    summary:
      'Domino: iedereen verlengt zijn eigen trein of de gezamenlijke Mexicaanse trein. Een ronde eindigt wanneer een speler al zijn stenen heeft gelegd; met een dubbel-12-set speel je 13 rondes.',
    scoringHelp:
      'Aan het einde van de ronde telt iedereen de punten van zijn resterende stenen. Het laagste totaal na de 13 rondes wint. De ronde eindigt ook als niemand meer kan spelen.',
    variants: 'Velen tellen dubbel blanco als 50 punten in plaats van 0.',
  },
  uno: {
    name: 'Uno',
    summary:
      'Iedereen probeert zijn kaarten kwijt te raken door kleur of getal te volgen. Wie als eerste geen kaarten meer heeft, wint de ronde. Wie als eerste 500 punten heeft, wint.',
    scoringHelp:
      'De winnaar van de ronde scoort de waarde van de kaarten die de anderen nog hebben: getallen op hun waarde, neem twee, keer om en sla beurt over 20 punten, keuzekaart en neem vier 50 punten. De anderen scoren 0. Bonuskaarten van sommige edities zijn 40 punten waard. Is de laatste kaart een neem twee of neem vier, dan pakt de volgende speler eerst en wordt daarna geteld.',
    variants:
      'Veelgespeelde variant: iedereen telt de kaarten die hij nog in handen heeft, en wie als eerste 500 punten heeft, verliest (stel „Laagste score wint” in met doel 500). Veel families spelen ook zonder punten.',
  },
  'welcome-to': {
    name: 'Welcome To…',
    summary:
      'Getallenspel met scoreblokken: je nummert de huizen in drie straten door te kiezen uit gezamenlijke combinaties. Alles wordt aan het einde geteld.',
    scoringHelp:
      'Onderaan het blad staan de categorieën: bouwplannen, parken, zwembaden, uitzendbureaus, woonwijken. Tel ze op en trek de „bis”-huizen en geweigerde vergunningen af.',
  },
  wingspan: {
    name: 'Wingspan',
    summary: 'Je lokt vogels naar je natuurgebieden en combineert hun krachten over vier rondes. Alles wordt aan het einde geteld.',
    scoringHelp:
      'Tel op: punten van de vogels, bonuskaarten, rondedoelen, 1 per ei, 1 per voedsel opgeslagen op de kaarten, 1 per kaart onder een vogel geschoven.',
  },
  yams: {
    name: 'Yahtzee',
    summary:
      'Je gooit vijf dobbelstenen tot drie keer om combinaties te maken, en noteert het resultaat in een vakje op je blad. Na 13 beurten wint het hoogste totaal.',
    scoringHelp:
      'Bovenste deel: enen tot zessen, je telt de dobbelstenen van de gekozen waarde; 63 punten of meer geven een bonus van 35. Onderste deel: three of a kind en carré (som van alle vijf dobbelstenen), full house 25, kleine straat 30, grote straat 40, Yahtzee 50, kans (som van de dobbelstenen). Elke beurt vul je een vakje naar keuze in, met nul als de combinatie ontbreekt; elk vakje wordt één keer gebruikt. Elke extra Yahtzee geeft 100, als het Yahtzee-vakje al op 50 staat.',
    variants:
      'De waarden van het onderste deel, de bonus van het bovenste deel en de bonus voor een extra Yahtzee verschillen per familie; sommige bladen hebben extra vakjes (minimum, maximum…).',
  },
  cascadia: {
    name: 'Cascadia',
    summary: 'Je legt een landschap van tegels en plaatst er dieren op in patronen. Iedereen speelt twintig beurten, daarna wordt alles geteld.',
    scoringHelp:
      'Tel op: per dier (beer, wapiti, zalm, buizerd, vos) de score van zijn kaart, het grootste gebied van elk leefgebied met de meerderheidsbonussen en 1 per overgebleven natuurfiche.',
  },
  everdell: {
    name: 'Everdell',
    summary: 'Je bouwt een stad van bosdiertjes door werkers te plaatsen en kaarten te spelen, seizoen na seizoen. Alles wordt aan het einde geteld.',
    scoringHelp:
      'Tel op: de waarde van de kaarten in je stad, je puntenfiches, de bonussen van je welvaartskaarten, de reis en de behaalde gebeurtenissen.',
  },
  'terraforming-mars': {
    name: 'Terraforming Mars',
    summary:
      'Iedereen leidt een bedrijf dat Mars leefbaar maakt door temperatuur, zuurstof en oceanen te verhogen. Zijn alle drie vol, dan worden de punten geteld.',
    scoringHelp:
      'Tel op: je terraformwaarde, prijzen en mijlpalen, 1 per groengebied, 1 per groengebied naast elk van je steden en de punten op je kaarten (sommige trekken punten af).',
  },
};

/** Every catalogue game's name and guide in Dutch. */
export default nl;
