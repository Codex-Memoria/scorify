import type { GuideTranslations } from './types';

const de: GuideTranslations = {
  '10000': {
    name: 'Zehntausend',
    summary:
      'Würfelspiel mit Risiko: Punktende Würfel legt ihr beiseite und würfelt den Rest neu, auf die Gefahr hin, alles zu verlieren. Erreicht jemand 10.000, spielen die anderen die Runde zu Ende.',
    scoringHelp:
      'Jede 1 zählt 100, jede 5 zählt 50. Drei gleiche Würfel zählen 100 × ihren Wert (drei 1er: 1.000). Ein Wurf ohne punktenden Würfel kostet die Punkte des Zuges.',
    variants: 'Viele Runden ergänzen Kombinationen (Straße, drei Paare) oder verlangen ein Minimum zum Eröffnen.',
  },
  '2-pommes-3-pains': {
    name: '2 Pommes 3 Pains',
    summary:
      'Sagt laut die Summe der Äpfel und dann der Brote an, die auf drei Stapeln zu sehen sind. Das Spiel endet, wenn der Nachziehstapel leer ist.',
    scoringHelp:
      'Wer sich irrt, nimmt die Karten aus der Mitte. Am Ende zählt jede aufgenommene Karte 1 Punkt: Wer die wenigsten Karten hat, gewinnt.',
  },
  '6-qui-prend': {
    name: '6 nimmt!',
    summary:
      'Alle legen gleichzeitig eine Karte; die Karten werden in vier Reihen einsortiert. Wer die sechste Karte einer Reihe legt, nimmt die Reihe. Das Spiel endet, sobald jemand mehr als 66 Hornochsen hat; die niedrigste Summe gewinnt.',
    scoringHelp: 'Zählt die Hornochsen auf den in der Runde genommenen Karten: Das ist euer Rundenergebnis, das addiert wird.',
  },
  '7-wonders-duel': {
    name: '7 Wonders Duel',
    summary:
      '7 Wonders zu zweit: Ihr nehmt Karten aus einer Auslage über drei Zeitalter. Man kann sofort durch militärische oder wissenschaftliche Vorherrschaft gewinnen; sonst wird am Ende gezählt.',
    scoringHelp:
      'Addiert: Profanbauten (blau), Forschungsgebäude (grün), Handelsgebäude (gelb), Gilden, Weltwunder, Fortschrittsmarker, 1 Punkt je 3 Münzen und die Punkte der Militärleiste.',
    variants:
      'Ein militärischer oder wissenschaftlicher Sieg beendet das Spiel sofort: Tragt ihn beim Beenden der Partie ein. Mit der Erweiterung Pantheon: Große Tempel ersetzen die Gilden und bringen 5, 12 oder 21 Punkte für 1, 2 oder 3 Tempel; Aphrodite zählt 9 Punkte, Astarte 1 je Münze, die auf ihrer Karte liegt. Mit der Erweiterung Agora: Jede Kammer des Senats, die ihr kontrolliert, zählt 1 bis 3 Punkte; wer alle sechs kontrolliert, gewinnt sofort.',
  },
  '7-wonders': {
    name: '7 Wonders',
    summary: 'Ihr entwickelt eure Zivilisation über drei Zeitalter, indem ihr Karten auswählt. Alles wird am Ende der Partie gezählt.',
    scoringHelp:
      'Addiert sieben Kategorien: Weltwunder, Schatz (1 Punkt je 3 Münzen), Militär (Marker), Profanbauten (blau), Handelsgebäude (gelb), Wissenschaft (grün: jedes Symbol pro Art zum Quadrat, plus 7 je Satz aus allen drei Symbolen) und Gilden (lila).',
  },
  'aventuriers-du-rail': {
    name: 'Zug um Zug',
    summary:
      'Ihr setzt Waggons ein, um Städte zu verbinden und eure Zielkarten zu erfüllen. Das Spiel endet, wenn jemand fast keine Waggons mehr hat.',
    scoringHelp:
      'Jede Strecke zählt nach ihrer Länge: 1, 2, 4, 7, 10 oder 15 Punkte für 1 bis 6 Waggons. Am Ende bringt eine erfüllte Zielkarte ihren Wert, eine nicht erfüllte kostet ihn. Die längste zusammenhängende Strecke bringt 10.',
    tieBreak: 'Bei Gleichstand gewinnt, wer die meisten Zielkarten erfüllt hat, dann wer die längste Strecke hat; sonst wird der Sieg geteilt.',
  },
  azul: {
    name: 'Azul',
    summary:
      'Ihr nehmt Fliesen, um eure Wand zu verzieren. Jede gelegte Fliese punktet nach ihren Nachbarn. Das Spiel endet am Ende der Runde, in der jemand eine Reihe vervollständigt.',
    scoringHelp:
      'Eine einzelne Fliese zählt 1; sonst zählt ihr die verbundenen Fliesen in Reihe und Spalte. Fliesen auf dem Boden kosten −1, −1, −2, −2, −2, −3, −3, die Summe sinkt aber nie unter 0. Am Ende: 2 je Reihe, 7 je Spalte, 10 je vollständiger Farbe.',
    tieBreak: 'Bei Gleichstand gewinnt, wer die meisten Reihen seiner Wand vervollständigt hat; sonst wird der Sieg geteilt.',
  },
  belote: {
    name: 'Belote',
    summary:
      'Stichspiel mit 32 Karten, meist in zwei Teams zu zweit. Wer Trumpf wählt, muss mehr Punkte machen als die Gegner. Das erste Team mit 1.000 Punkten gewinnt.',
    scoringHelp:
      'Ein Spiel zählt 162 Punkte (dix de der inklusive), plus 20 für belote-rebelote. Macht der Spielnehmer weniger als die Verteidigung, ist er „dedans“: Die Verteidigung bekommt die 162 Punkte. Capot (alle Stiche): 252 Punkte. Bei Gleichstand 81-81 (litige) bekommt die Verteidigung ihre Punkte, die des Spielnehmers gehen an das Team, das das nächste Spiel gewinnt. Meldungen (Terz 20, Quarte 50, Quinte 100, Vierlinge 100 bis 200) zählen, um die Verteidigung zu schlagen.',
    variants:
      'Viele spielen auf 501 Punkte statt 1.000. Nicht jede Runde spielt mit Meldungen; vier Siebenen oder vier Achten zählen nichts. Der französische Belote-Verband spielt die klassische Belote ohne Meldungen.',
  },
  briscola: {
    name: 'Briscola',
    summary:
      'Italienisches Stichspiel mit 40 Karten und einer Trumpffarbe, der Briscola, ohne Bedienpflicht. Im Spiel sind 120 Punkte: Wer mindestens 61 macht, gewinnt die Runde. Wer zuerst 3 Runden gewinnt, gewinnt das Spiel.',
    scoringHelp:
      'Zählt am Ende der Runde eure Stiche: Ass 11, Drei 10, König 4, Reiter 3, Bube 2, die übrigen 0. Gebt 1 für den Gewinner und 0 für die anderen ein; bei 60 zu 60 bekommt niemand etwas.',
    variants:
      'Zu viert oder zu sechst spielt man in zwei Teams: Schaltet in den Spieleinstellungen „Teamspiel“ ein. Für ein kurzes Spiel setzt das Ziel auf 2. Mit französischen Karten ersetzt die Dame den Reiter.',
  },
  burraco: {
    name: 'Burraco',
    summary:
      'Italienischer Verwandter von Canasta: In Teams legt ihr Karten gleichen Werts und Folgen aus; eine Kombination aus mindestens sieben Karten ist ein Burraco. Wer seine Hand leert, nimmt ein Pozzetto, eine zweite Hand mit elf Karten. Das Spiel endet, wenn ein Team über 2.000 Punkte kommt; die höchste Summe gewinnt.',
    scoringHelp:
      'Zählt die ausgelegten Karten zusammen und zieht die auf der Hand ab: Joker 30, Zwei 20, Ass 15, Acht bis König 10, Drei bis Sieben 5. Dazu +200 je reinem Burraco, +150 je halbreinem Burraco, +100 je Burraco, in dem ein Joker oder eine Zwei eine Karte ersetzt, +100 für das Team, das ausmacht, −100 für ein Team, das sein Pozzetto nicht genommen hat (0, wenn beide es nicht genommen haben). Eine Runde kann also negativ sein.',
    variants:
      'Halbrein ist ein Burraco mit sieben natürlichen Karten in Folge und einem Joker oder einer Zwei am Ende, oder mit sieben Karten gleichen Werts und einem Joker oder einer Zwei. Im Turnier spielt man eine feste Zahl von Runden ohne Punkteziel. Zu zweit wird genauso gezählt.',
  },
  cabanga: {
    name: 'Cabanga!',
    summary:
      'Ihr leert eure Hand, indem ihr in die Lücken zwischen den ausliegenden Werten spielt; wer eine Lücke öffnet, bekommt von den anderen Karten zugeschoben. Das Spiel endet, wenn jemand 18 erreicht.',
    scoringHelp:
      'Jede Karte auf der Hand kostet 1 Punkt (Werte 1–3 und 16–18), 2 Punkte (4–6 und 13–15) oder 3 Punkte (7–12). Die niedrigste Summe gewinnt.',
  },
  canasta: {
    name: 'Canasta',
    summary:
      'Legespiel in Teams mit zwei Kartenspielen und vier Jokern: Ihr legt Karten gleichen Werts aus, und sieben zusammen sind ein Canasta. Mindestens eines braucht ihr, um die Runde zu beenden. Das Spiel endet, wenn ein Team 5.000 Punkte erreicht; die höchste Summe gewinnt.',
    scoringHelp:
      'Zählt die ausgelegten Karten zusammen und zieht die auf der Hand ab: Joker 50, Ass und Zwei 20, Acht bis König 10, die übrigen 5. Dazu +500 je reinem Canasta, +300 je Canasta mit Joker oder Zwei, +100 fürs Ausmachen (+200, wenn die ganze Hand auf einmal liegt) und +100 je roter Drei (800 für alle vier). Ein Team, das nichts ausgelegt hat, zieht seine roten Dreien ab.',
    variants:
      'Zu zweit oder zu dritt spielt jeder für sich: Schaltet in den Spieleinstellungen „Teamspiel“ aus. Die erste Auslage muss mindestens 50 Punkte wert sein, 90 ab insgesamt 1.500 Punkten und 120 ab 3.000. Ein Team mit negativer Summe darf schon ab 15 Punkten auslegen. Das moderne amerikanische Canasta zählt anders und geht bis 8.500 Punkte.',
  },
  carcassonne: {
    name: 'Carcassonne',
    summary:
      'Ihr legt Plättchen, um Straßen, Städte und Klöster zu bilden, und setzt eure Gefolgsleute darauf. Punkte gibt es während des Spiels und am Ende, wenn die Plättchen aufgebraucht sind.',
    scoringHelp:
      'Fertige Straße: 1 Punkt je Plättchen. Fertige Stadt: 2 je Plättchen und 2 je Wappen. Umschlossenes Kloster: 9. Am Ende zählen unfertige Elemente 1 je Plättchen (und je Wappen); jede fertige Stadt bringt den Bauern, die die Wiese beherrschen, 3 Punkte.',
  },
  cartographers: {
    name: 'Cartographers',
    summary: 'Ihr zeichnet eine Karte über vier Jahreszeiten; in jeder Jahreszeit bringen zwei Aufträge Punkte.',
    scoringHelp:
      'Am Ende jeder Jahreszeit wertet ihr die beiden Aufträge der Jahreszeit, addiert eure Münzen und zieht 1 je leerem Feld neben einem Monster ab. Tragt diese Summe als Runde der Jahreszeit ein.',
  },
  catan: {
    name: 'Catan',
    summary: 'Ihr sammelt Rohstoffe, um Straßen, Siedlungen und Städte zu bauen. Wer in seinem Zug als Erster 10 Siegpunkte hat, gewinnt sofort.',
    scoringHelp:
      'Siedlung 1 Punkt, Stadt 2, längste Handelsstraße 2, größte Rittermacht 2, Siegpunktkarte 1. Tragt die Summe aller in jeder Runde ein oder nur am Ende.',
  },
  'chateau-combo': {
    name: 'Château Combo',
    summary: 'Ihr heuert Figuren an, um ein Schloss aus 3 × 3 Karten zu bauen, deren Effekte sich kombinieren. Alles wird am Ende gezählt.',
    scoringHelp:
      'Jede Karte eures Schlosses bringt die Punkte, die ihr Effekt angibt (je nach Position, Nachbarn, Wappen…). Eine verdeckte Karte bringt nichts. Addiert sie alle, plus 1 Punkt je übrigem Schlüssel.',
  },
  chinchon: {
    name: 'Chinchón',
    summary:
      'Spanisches Kartenspiel: Ihr tauscht eure sieben Karten einzeln aus, um Sätze und Folgen zu bilden, und schließt, sobald nur noch wenige Punkte auf der Hand sind. Das Spiel endet, wenn jemand über 100 Punkte kommt; die niedrigste Summe gewinnt.',
    scoringHelp:
      'Jeder bekommt den Wert seiner nicht kombinierten Karten; im spanischen Blatt mit 40 Karten zählt der Bube 8, der Reiter 9 und der König 10. Wer mit sieben kombinierten Karten schließt, zieht 10 Punkte ab: Gebt −10 ein. Außer in diesem Fall dürfen die anderen ihre Restkarten vor dem Zählen an die Kombinationen des Schließenden anlegen.',
    variants:
      'In vielen Runden gewinnt ein Chinchón, sieben aufeinanderfolgende Karten einer Farbe, das Spiel sofort, egal wie es steht. Oft scheidet auch aus, wer über 100 kommt, und die anderen spielen weiter: Entfernt dann das Ziel und beendet das Spiel selbst.',
  },
  codenames: {
    name: 'Codenames',
    summary: 'Zwei Teams: Der Geheimdienstchef jedes Teams lässt seine Wörter mit jeweils nur einem Hinweis erraten, ohne den Attentäter zu treffen.',
    scoringHelp: 'Das Spiel zählt keine Punkte: Tippt auf das Team, das die Runde gewinnt, und spielt so viele Runden, wie ihr wollt.',
  },
  coinche: {
    name: 'Coinche',
    summary:
      'Belote mit Reizen, in zwei Teams zu zweit. Die Teams sagen einen Kontrakt an (von 80 bis 180 oder capot); das Team, das den Zuschlag bekommt, muss ihn erfüllen. Das erste Team, das die vereinbarte Summe erreicht, gewinnt.',
    scoringHelp:
      'Kontrakt erfüllt: Das Team bekommt den Wert des Kontrakts plus seine gemachten Punkte; die Verteidigung bekommt ihre Punkte. Ein erfüllter Capot, angesagt oder nicht, zählt standardmäßig nur 250; die Spielregeln können die gemachten Punkte hinzufügen. Kontrakt verloren: Die Verteidigung bekommt 160 plus den Wert des Kontrakts. Coinché werden die Punkte verdoppelt, surcoinché vervierfacht. Meldungen (Terz 20, Quarte 50, Quinte 100, Vierlinge 100 bis 200) zählen für den Kontrakt, und das Team muss außerdem mehr als die Verteidigung machen; standardmäßig werden sie nicht verdoppelt.',
    variants:
      'Das Ziel variiert je nach Runde: 1.000, 1.500 oder 2.000 Punkte. Auch die Abrechnung: Manche zählen nur die Ansage (ohne die gemachten Punkte) oder werten die Coinche anders. Manche Runden spielen auch Ohne Trumpf und Alles Trumpf. So zählt der französische Belote-Verband: coinchierter Kontrakt mit 160, Meldungen vervielfacht und an den Sieger, Capot mit 250 plus Gebot, Punkte auf Zehner gerundet.',
  },
  'crack-list': {
    name: 'Crack List',
    summary:
      'Stadt-Land-Fluss mit Karten: Ihr legt eine Buchstabenkarte und nennt in weniger als 20 Sekunden ein Wort zum Thema. Wer zuerst seine Hand leert, gewinnt die Runde.',
    scoringHelp: 'Das Spiel zählt keine Punkte: Tragt 1 Punkt für den Gewinner jeder Runde ein.',
    variants: 'Die Quellen unterscheiden sich beim Ende: 3 Runden (die meisten gewonnenen Runden) oder wer zuerst 3 Runden gewinnt.',
  },
  'dame-de-pique': {
    name: 'Hearts',
    summary:
      'Stichspiel, bei dem man Herzen und die Pik-Dame vermeidet. Das Spiel endet, wenn jemand 100 Punkte erreicht; die niedrigste Summe gewinnt.',
    scoringHelp:
      'Jedes genommene Herz zählt 1 Punkt, die Pik-Dame 13. Nimmt jemand alle Herzen und die Dame („schießt den Mond“), bekommt er 0 und alle anderen je 26 oder er zieht, je nach Runde, 26 von seiner Summe ab.',
    variants:
      'Legt in den Spielvarianten fest, wie der Mond zählt: +26 für jeden anderen oder −26 für den Schützen. Die Weitergaberichtung und wann Herz ausgespielt werden darf, sind von Runde zu Runde verschieden, ohne die Zählung zu ändern. Zu dritt oder zu fünft werden ein paar niedrige Karten entfernt, um das Spiel aufzuteilen. Manche Runden ziehen 10 Punkte ab, wenn man den Karo-Buben nimmt.',
  },
  darts: {
    name: 'Darts',
    summary:
      'Alle werfen pro Aufnahme drei Pfeile auf die Scheibe und ziehen ihre Punkte von einem Startwert ab, meist 501. Wer zuerst genau auf 0 kommt, gewinnt.',
    scoringHelp:
      'Ein Segment zählt seine Zahl, doppelt im äußeren Ring, dreifach im mittleren Ring. Das Bull zählt 25, seine Mitte 50. Der letzte Pfeil muss in einem Doppel oder der Mitte landen: Eine Aufnahme, die unter 0 geht, 1 übrig lässt oder ohne Doppel auf 0 kommt, zählt nicht.',
    variants:
      'Gespielt wird auch ab 301 oder 701. Manche Runden verlangen, mit einem Doppel zu beginnen, oder lassen jeden Pfeil zum Finish zu, oder ein Doppel oder Triple („Master Out“).',
  },
  dekal: {
    name: 'Dékal',
    summary: 'Ihr baut ein Raster aus 4 × 4 Karten, indem ihr pro Zug eine Karte einschiebt. Alles wird am Ende gezählt.',
    scoringHelp:
      'Alle benachbarten Karten (nebeneinander, nicht diagonal) mit gleichem Wert heben sich auf; addiert die übrigen Karten. Die niedrigste Summe gewinnt.',
    tieBreak: 'Bei Gleichstand gewinnt, wer die wenigsten Karten übrig hat; sonst wird der Sieg geteilt.',
    variants: 'Für eine längere Partie spielt Runde um Runde, bis jemand 100 erreicht.',
  },
  dixit: {
    name: 'Dixit',
    summary:
      'Der Erzähler gibt einen Hinweis zu einer Bildkarte; die anderen legen eine passende Karte dazu, dann stimmen alle ab. Das Spiel endet, wenn jemand 30 Punkte erreicht.',
    scoringHelp:
      'Finden alle oder niemand die Karte des Erzählers: Der Erzähler bekommt 0, die anderen 2. Sonst: Der Erzähler und alle, die sie gefunden haben, bekommen 3. Außerdem bekommt jeder 1 Punkt je Stimme für seine Karte (außer dem Erzähler).',
  },
  dominion: {
    name: 'Dominion',
    summary:
      'Ihr baut euer Deck auf, indem ihr im Lauf des Spiels Karten kauft. Das Spiel endet, wenn die Provinzen oder drei Stapel leer sind; alles wird am Ende gezählt.',
    scoringHelp:
      'Zählt die Punktekarten in eurem Deck: Anwesen 1, Herzogtum 3, Provinz 6. Jeder Fluch zählt −1. Manche Königreichkarten bringen ebenfalls Punkte (Gärten…).',
  },
  doppelkopf: {
    name: 'Doppelkopf',
    summary:
      'Stichspiel mit 48 Karten: Die beiden mit den Kreuz-Damen spielen zusammen, und die anderen merken es erst im Spiel. Gespielt wird die vereinbarte Zahl von Spielen; die höchste Summe gewinnt.',
    scoringHelp:
      'Die Gewinner bekommen den Wert des Spiels, die Verlierer denselben als Minus: Die Summe ist immer 0. Zählt 1 fürs Spiel, 1 mehr gegen die Alten, 2 je Ansage Re oder Kontra, 1 für jede Stufe, die die Verlierer verfehlen (keine 90, keine 60, keine 30, schwarz), und 1 je angesagter Stufe. Sonderpunkte (Fuchs, Karlchen, Doppelkopf) zählen je 1, außer beim Solo. Beim Solo gewinnt oder verliert der Solist das Dreifache.',
    variants:
      'Zu fünft setzt der Geber aus und bekommt 0. Im Turnier spielt man 24 Spiele, mit einem Pflichtsolo pro Person. Viele Runden haben eigene Regeln: Einigt euch vor dem Start. Die Spielvarianten bieten Bockspiele, die doppelt zählen.',
  },
  'duck-and-cover': {
    name: 'Duck & Cover',
    summary: 'Ihr bewegt die aufgerufenen Enten, um eine Karte zu bedecken oder daneben abzutauchen. Drei Runden.',
    scoringHelp:
      'Addiert die sichtbaren Spritzer (1 bis 5) eurer Stapel. Beendet ihr die Runde mit nur einem Stapel, wird diese Summe negativ. Die niedrigste Summe nach 3 Runden gewinnt.',
    tieBreak: 'Bei Gleichstand gewinnt, wer am Ende der 3. Runde die wenigsten sichtbaren Karten hat; sonst wird der Sieg geteilt.',
    variants: 'Varianten Wettkampf, Druck (Minuspunkte in der 3. Runde verdoppelt), Kooperativ.',
  },
  'flip-7': {
    name: 'Flip 7',
    summary:
      'Spiel mit Risiko: Ihr deckt Karten einzeln auf, aber ein Doppel lässt euch alles verlieren. Das Spiel endet am Ende der Runde, in der jemand 200 Punkte erreicht.',
    scoringHelp:
      'Addiert eure Zahlenkarten, verdoppelt, wenn ihr die ×2 habt, und addiert dann die Modifikatoren (+2 bis +10). Sieben verschiedene Zahlen: +15 Punkte. Ein Doppel: 0 für die Runde.',
  },
  gwent: {
    name: 'Gwent',
    summary:
      'Duell auf drei Reihen mit einer Hand aus zehn Karten für die ganze Partie; ihr passt, um die Runde zu beenden. Zwei gewonnene Runden gewinnen die Partie.',
    scoringHelp: 'Die Runde gewinnt, wessen ausgespielte Karten die höchste Stärkesumme haben: Tragt 1 Punkt für ihn ein.',
  },
  harmonies: {
    name: 'Harmonies',
    summary:
      'Ihr gestaltet Landschaften mit farbigen Spielsteinen, um Tiere anzusiedeln. Das Spiel endet, wenn der Vorrat leer oder ein Spielbrett fast voll ist; alles wird am Ende gezählt.',
    scoringHelp: 'Addiert die Punkte eurer Landschaften (Bäume, Berge, Felder, Gebäude, Wasser, laut Übersicht) und die eurer Tierkarten.',
    variants:
      'Mit der Erweiterung Crescendo: Jedes vollendete Heiligtum bringt 3 Punkte je benachbartem Spielstein einer seiner zwei Farben; jeder Flüster-Würfel 2 Punkte allein auf seinem Feld, 5 mit einem Tierwürfel.',
  },
  jungo: {
    name: 'Jungo',
    summary:
      'Ihr sortiert eure Hand nie um; ihr schlagt die ausliegende Kombination mit Karten, die in eurer Hand nebeneinander liegen. Wer zuerst seine Hand leert, gewinnt die Runde.',
    scoringHelp: 'Das Spiel zählt keine Punkte: Tragt 1 Punkt für den Gewinner jeder Runde ein.',
    variants: 'Ohne Punkte gewinnt, wer zuerst seine Hand leert, die Partie.',
  },
  kingdomino: {
    name: 'Kingdomino',
    summary: 'Ihr baut mit Dominosteinen ein Königreich aus 5 × 5 Feldern. Alles wird am Ende der Partie gezählt.',
    scoringHelp:
      'Für jedes Gebiet (verbundene Felder derselben Landschaft) multipliziert ihr die Anzahl der Felder mit der Anzahl der Kronen; ein Gebiet ohne Krone zählt 0. Addiert alle eure Gebiete.',
    variants: 'Fortgeschrittene Regeln: +10, wenn die Burg in der Mitte liegt, +5, wenn das Königreich vollständig ist.',
  },
  klaverjas: {
    name: 'Klaverjas',
    summary:
      'Niederländischer Verwandter von Belote, mit 32 Karten und zwei Teams zu zweit: Wer Trumpf wählt, muss mehr als die Hälfte der Punkte machen. Gespielt werden 16 Spiele; die höchste Summe gewinnt.',
    scoringHelp:
      'Ein Spiel zählt 162 Punkte, davon 10 für den letzten Stich, plus Meldungen (Roem): Dreierfolge 20, Viererfolge 50, König und Dame in Trumpf 20, vier gleiche Karten 100 (Buben 200 an vielen Tischen) und 100, wenn das Team, das Trumpf gewählt hat, alle Stiche macht. Macht es nicht mehr als das andere, bekommt es 0, und die Gegner bekommen alles, auch den Roem.',
    variants:
      'Manche Runden spielen bis 1.500 Punkte statt 16 Spiele: Stellt das Ziel ein und entfernt die Zahl der Runden. Gibt ein Team Kontra (kraken), bekommen die Gewinner alle Punkte des Spiels, verdoppelt. In den Spielvarianten wählt ihr, ob vier Buben 100 oder 200 zählen, ob Kontra auch die Meldungen vervielfacht und ob alle Stiche den Gegnern 100 bringen.',
  },
  'le-baron': {
    name: 'Le Baron',
    summary:
      'Ihr legt eure Karten in fünf Reihen; die sechste Karte oder der sechste Kopf derselben Farbe lässt euch die Reihe nehmen. Alles wird am Ende gezählt.',
    scoringHelp: '1 Strafpunkt je genommenem Hornochsen (Baron-Karten zählen 6). Die niedrigste Summe gewinnt.',
    variants: 'Variante: Die Köpfe zählen positiv und die höchste Summe gewinnt.',
  },
  'les-cinq-rois': {
    name: 'Les Cinq Rois',
    summary:
      'Rommé mit fünf Farben: Die Hand wächst mit jedem Spiel um eine Karte (von 3 bis 13 Karten) und die Jokerkarte wechselt. Insgesamt elf Spiele.',
    scoringHelp:
      'Wer alles ablegt, bekommt 0. Die anderen zählen ihre restlichen Karten: 3 bis 10 nach Wert, Bube 11, Dame 12, König 13, Joker des Spiels 20, Joker 50.',
    variants: 'Express-Partie: Beginnt bei einem späteren Spiel.',
  },
  'level-8': {
    name: 'Level 8',
    summary: 'Ihr müsst acht vorgegebene Kombinationen nacheinander erfüllen. Wer als Erster Level 8 abschließt, gewinnt.',
    scoringHelp:
      'Euer Punktestand ist euer Level. In jeder Runde: +2 für den, der seine Hand leert, +1 für alle, die ihre Kombination ausgelegt haben, sonst 0.',
  },
  ligretto: {
    name: 'Ligretto',
    summary:
      'Reaktionsspiel: Alle legen gleichzeitig ihre Karten in die Mitte, in Farbreihen. Die Runde endet, wenn jemand seinen Ligretto-Stapel geleert hat.',
    scoringHelp: 'Jede in die Mitte gelegte Karte bringt 1 Punkt; jede Karte, die in eurem Ligretto-Stapel bleibt, kostet 2.',
  },
  'love-letter': {
    name: 'Love Letter',
    summary:
      'Jeder hat nur eine Karte auf der Hand: Ihr zieht, spielt eine aus und schaltet eure Rivalen aus. Wer als Letzter übrig bleibt oder die stärkste Karte hat, gewinnt die Runde.',
    scoringHelp:
      'Der Gewinner der Runde erhält einen Gunstmarker (tragt 1 Punkt ein). In der Ausgabe von 2019 bringt die Spionin einen weiteren Marker, wenn nur ein Spieler sie gespielt oder abgelegt hat.',
    variants: 'Benötigte Marker nach Spielerzahl: 6 bei 2, 5 bei 3, 4 bei 4, 3 bei 5 oder 6.',
  },
  'maudit-mot-dit': {
    name: 'Maudit Mot Dit',
    summary: 'Ihr lasst ein Wort mit einer genauen Anzahl von Hinweisen aus je einem Wort erraten. Jeder lässt zweimal raten.',
    scoringHelp:
      'Genau mit der angesagten Anzahl an Hinweisen erraten: Ratender und Hinweisgeber bekommen beide diese Zahl. Früher erraten: Nur der Ratende punktet. Am Ende: Pech −1 und Fluch −4.',
  },
  rami: {
    name: 'Rommé',
    summary:
      'Legespiel mit zwei Kartenspielen: Ihr legt Sätze und Folgen aus. Wer zuerst keine Karten mehr hat, beendet die Runde. Das Spiel endet, wenn jemand 1.000 Punkte erreicht; die niedrigste Summe gewinnt.',
    scoringHelp:
      'Wer alle Karten abgelegt hat, bekommt 0. Die anderen zählen ihre restlichen Karten: Zwei bis Zehn nach Wert, Bildkarten 10, Ass 11, Joker 20.',
    variants:
      'Je nach Runde bekommt 100 Punkte, wer noch nichts ausgelegt hat, ein Hand-Rommé verdoppelt die Punkte der anderen, und der Joker zählt 25 oder 50. Auch das Ziel ist verschieden: Ändert es vor dem Spiel oder legt stattdessen eine Zahl von Runden fest.',
  },
  scopa: {
    name: 'Scopa',
    summary:
      'Italienisches Kartenspiel: Mit einer Handkarte nehmt ihr eine Karte gleichen Werts vom Tisch oder mehrere, die zusammen so viel zählen. Wer den Tisch auf einmal leert, macht eine Scopa. Das Spiel endet, wenn jemand 11 Punkte erreicht; die höchste Summe gewinnt.',
    scoringHelp:
      'In jeder Runde: 1 Punkt je Scopa, 1 für die meisten Karten, 1 für die meisten Münzen (oder Karos), 1 für die Münz-Sieben und 1 für die beste Primiera. Bei Gleichstand bekommt niemand den Punkt. Primiera: Zählt eure beste Karte jeder Farbe zusammen (7: 21, 6: 18, Ass: 16, 5: 15, 4: 14, 3: 13, 2: 12, Bildkarte: 10). Für die Primiera braucht ihr eine Karte jeder Farbe. Die letzten Karten der Runde zu nehmen, ist keine Scopa.',
    variants:
      'Zu viert oder zu sechst spielt man in zwei Teams: Schaltet in den Spieleinstellungen „Teamspiel“ ein. Manche Runden spielen bis 16 oder 21 Punkte. Steht es am Ende gleich, spielt ihr eine weitere Runde.',
  },
  skat: {
    name: 'Skat',
    summary:
      'Stichspiel mit 32 Karten: Nach dem Reizen spielt einer allein gegen die beiden anderen. Gespielt wird die vereinbarte Zahl von Spielen; die höchste Summe gewinnt.',
    scoringHelp:
      'Nur der Alleinspieler bekommt Punkte. Spielwert: Karo 9, Herz 10, Pik 11, Kreuz 12 oder Grand 24, mal die Zahl der Spitzen (mit oder ohne) plus 1, und je 1 mehr für Hand, Schneider, Schwarz und deren Ansagen. Null: 23, Hand 35, Ouvert 46, Ouvert Hand 59. Verloren: Der doppelte Wert wird abgezogen.',
    variants:
      'Zu viert setzt der Geber aus und bekommt 0. Im Turnier spielt man 48 Spiele zu viert und 36 zu dritt. Es gibt kein Punkteziel: Legt die Zahl der Runden vor dem Spiel fest oder hört auf, wann ihr wollt. Die Spielvarianten bieten Kontra und die Turnierwertung. Einen Ramsch tragt ihr von Hand ein.',
  },
  sueca: {
    name: 'Sueca',
    summary:
      'Das meistgespielte Kartenspiel Portugals, mit 40 Karten und zwei Teams zu zweit: Ihr müsst mehr als 60 der 120 Punkte im Spiel holen. Das erste Team mit 4 Siegpunkten gewinnt.',
    scoringHelp:
      'Zählt eure Stiche: Ass 11, Sieben 10, König 4, Bube 3, Dame 2, die übrigen 0. Das Team über 60 bekommt 1 Siegpunkt, 2 ab 91 Punkten, 4, wenn es alle Stiche macht. Bei 60 zu 60 bekommt niemand etwas, und die nächste Runde ist 1 Siegpunkt mehr wert.',
  },
  triominos: {
    name: 'Triominos',
    summary:
      'Dominosteine als Dreiecke: Legt eure Steine so, dass die Zahlen an gemeinsamen Seiten übereinstimmen. Zu zweit nimmt jeder 9 Steine, zu dritt oder viert 7. Oft spielt man mehrere Runden bis 400 Punkte.',
    scoringHelp:
      'Jeder gelegte Stein bringt die Summe seiner drei Zahlen; Brücke +40, Sechseck +50, doppeltes Sechseck +60, dreifaches Sechseck +70. Jeder gezogene Stein kostet 5 Punkte, und 10 mehr, wenn man nach 3 Zügen immer noch nicht legen kann; ist der Vorrat leer, setzt man ohne Strafe aus. Wer seine Bank leert, bekommt 25 Punkte plus die Zahlen auf den Bänken der anderen; ist das Spiel blockiert, zieht jeder die Zahlen seiner Steine ab. Notiert am Ende der Runde die Summe jedes Spielers.',
    variants:
      'Der erste Stein und manche Boni unterscheiden sich je nach Ausgabe (Classic, Deluxe, Familie). Ohne Zielpunktzahl entscheidet eine einzige Runde.',
  },
  'uno-flip': {
    name: 'Uno Flip',
    summary:
      'Uno mit zwei Seiten: Die Flip-Karte dreht alle Karten um, von der hellen auf die viel härtere dunkle Seite. Wer zuerst 500 Punkte hat, gewinnt.',
    scoringHelp:
      'Der Gewinner der Runde bekommt die Karten, die die anderen noch haben, gezählt auf der Seite, auf der die Runde endete. Helle Seite: Zahlen nach Wert, +1 10, Richtungswechsel, Aussetzen und Flip 20, Farbwahl 40, Farbwahl +2 50. Dunkle Seite: +5, Richtungswechsel und Flip 20, Alle setzen aus 30, Farbwahl 40, Farbwahl ziehen bis Farbe 60.',
    variants:
      'Variante aus der Regel: Jeder zählt die Karten auf seiner eigenen Hand, und erreicht jemand 500 Punkte, gewinnt die niedrigste Summe (stellt „Niedrigste Punktzahl gewinnt“ ein).',
  },
  'uno-no-mercy': {
    name: 'Uno No Mercy',
    summary:
      'Uno ohne Gnade: +6- und +10-Karten, Strafen, die sich addieren, die 7 tauscht Hände und die 0 lässt sie kreisen. Wer 25 Karten auf der Hand hat, scheidet aus.',
    scoringHelp:
      'Die Regel zählt keine Punkte: Die Runde gewinnt, wer zuerst keine Karten mehr hat, oder wer als Letzter noch im Spiel ist. Notiert 1 Punkt pro gewonnene Runde.',
    variants:
      'Manche Runden zählen die Karten der Verlierer wie bei Uno. Eine sanftere Partie lässt das Ausscheiden bei 25 Karten weg. Je nach Ausgabe spielen 2 bis 6 oder 2 bis 8.',
  },
  kems: {
    name: 'Kemps',
    summary:
      'Kartenspiel im Team: Jeder versucht, vier Karten gleichen Werts zu sammeln, und zeigt es seinem Partner mit einem vorher vereinbarten geheimen Zeichen. Der Partner ruft „Kems“; Gegner, die das Zeichen bemerkt haben, rufen „Contre-Kems“.',
    scoringHelp:
      'Ein richtiges Kems oder Contre-Kems bringt dem Team, das es ruft, 1 Punkt, ein doppeltes Kems (beide Partner haben einen Vierling) 2 Punkte. Ein falscher Ruf gibt den Gegnern 1 Punkt.',
    variants:
      'Es gibt kein offizielles Ziel: 5 Punkte passen für eine erste Partie. Zu sechst oder zu acht spielt man in 3 oder 4 Teams. Variante KEMPS: Das Team, das eine Runde verliert, bekommt einen Buchstaben, und wer zuerst KEMPS geschrieben hat, verliert (stellt „Niedrigste Punktzahl gewinnt“ mit dem Ziel 5 ein). Manche Runden geben 2 Punkte für ein Kems und 4 für ein doppeltes Kems.',
  },
  manille: {
    name: 'Manille',
    summary:
      'Stichspiel mit 32 Karten in zwei Teams zu zweit, bei dem die Zehn, die Manille, die höchste Karte ist. Jedes Spiel zählt 68 Punkte; nur das Team mit mehr als 34 punktet.',
    scoringHelp:
      'Zehn 5, Ass 4, König 3, Dame 2, Bube 1, dazu 1 Punkt pro Stich: 68 pro Spiel. Das Gewinnerteam bekommt seine Punkte über 34 (42 zu 26: 8 Punkte), ohne Trumpf verdoppelt. Bei 34-34 zählt das Spiel nicht.',
    variants:
      'Es gibt kein offizielles Ziel: Legt vor der Partie eines in den Spieleinstellungen fest. Manille wird stumm, gesprochen oder als Coinchée gespielt; die Kontrakte der Coinchée berücksichtigt der Rechner nicht. Kontra und Rekontra schaltet ihr in den Spielvarianten ein.',
  },
  'mille-bornes': {
    name: 'Mille Bornes',
    summary:
      'Autorennen mit Karten: Legt Kilometerkarten, um genau 1000 km zu erreichen, bremst die Gegner (Stopp, Reifenpanne…) und schützt euch mit Schutzkarten. Gespielt wird über mehrere Runden bis 5.000 Punkte.',
    scoringHelp:
      'Jede Runde: 1 Punkt pro Kilometer, 100 pro Schutzkarte (+300 für alle vier) und 300 pro Coup fourré. Wer 1000 km erreicht, bekommt 400 mehr, +300 für eine verzögerte Aktion (Stapel aufgebraucht), +300 für eine sichere Fahrt (keine 200-km-Karte) und +500 für einen Shutout (die Gegner haben keine Kilometer).',
    variants: 'Zu viert spielt man oft in zwei Teams zu zweit, zu sechst in drei Teams: Schaltet in den Spieleinstellungen „Teamspiel“ ein.',
  },
  'mille-sabords': {
    name: 'Piraten Kapern',
    summary:
      'Piraten-Würfelspiel: Ihr würfelt neu, solange ihr euch traut, aber drei Totenköpfe lassen euch alles verlieren. Erreicht jemand 6.000 Punkte, spielen die anderen eine letzte Runde.',
    scoringHelp:
      'Kombinationen gleicher Seiten: 3 = 100, 4 = 200, 5 = 500, 6 = 1.000, 7 = 2.000, 8 = 4.000. Jeder Diamant und jede Münze zählt zusätzlich 100. Volle Truhe (alle Würfel punkten): +500. Die gezogene Karte verändert den Zug (Pirat ×2, Totenkopfinsel…).',
  },
  mito: {
    name: 'Mito',
    summary: 'Ablegespiel, bei dem Schummeln erlaubt ist, unter den Augen des Wächters. Ihr spielt so viele Runden, wie es Spieler gibt.',
    scoringHelp:
      'Leert jemand seine Hand, zählen die anderen ihre Karten: 1 Punkt je grauer Karte, 5 je Aktionskarte, 10 je Mito. Die niedrigste Summe gewinnt.',
  },
  moustache: {
    name: 'Moustache',
    summary: 'Stichspiel in Teams, die jede Runde ausgelost werden; jede Runde kommt eine Regel hinzu. Vier Runden, ein Einzelsieger.',
    scoringHelp:
      'Das Team mit den meisten Sternen gewinnt die Runde, und jedes Mitglied zieht einen Pokalmarker: Tragt den Wert des Markers ein. Die höchste Summe nach 4 Runden gewinnt.',
  },
  'mouton-mouton': {
    name: 'Mouton-Mouton',
    summary: 'Die Partner vervollständigen gleichzeitig denselben Satz und müssen dasselbe Wort sagen.',
    scoringHelp:
      'Jede Übereinstimmung bringt eine Karte; ihr könnt eure Karten sichern oder weitermachen, und ein Fehlschlag kostet die nicht gesicherten. Tragt die gewonnenen Karten je Team ein.',
    variants: 'Express-Version: Das erste Team mit 7 Karten gewinnt.',
  },
  odin: {
    name: 'Odin',
    summary:
      'Ablegespiel: Ihr legt einen höheren Wert als den auf dem Tisch und nehmt dann eine der ausgelegten Karten auf. Das Spiel endet am Ende der Runde, in der jemand 15 erreicht.',
    scoringHelp: 'Wer seine Hand leert, bekommt 0; die anderen bekommen 1 Punkt je restlicher Karte. Die niedrigste Summe gewinnt.',
    variants: 'Das Ziel kann 10, 20 oder mehr sein, oder nur eine Runde.',
  },
  papayoo: {
    name: 'Papayoo',
    summary:
      'Stichspiel, bei dem man vermeidet, Punkte zu nehmen. Eine besondere Farbe, die Payoo, zählt Punkte, und eine ausgeloste 7 ist sehr teuer. Die niedrigste Summe gewinnt. Die Zahl der Runden wird vor dem Start festgelegt.',
    scoringHelp:
      'Jede genommene Payoo zählt ihren Wert (1 bis 20). Die 7 der für die Runde ausgelosten Farbe (die Papayoo) zählt 40 Punkte. Eine Runde verteilt insgesamt 250 Punkte. Ergibt eine Runde nicht 250, wurde falsch gezählt.',
    variants:
      'Eine Partie mit 4 Runden dauert etwa 30 Minuten: Legt die Zahl der Runden beim Start der Partie fest. Zu siebt oder zu acht entfernt man vor dem Geben die vier „1“-Karten.',
  },
  'pili-pili': {
    name: 'Pili Pili',
    summary:
      'Stichspiel: Jeder sagt an, wie viele Stiche er machen wird, dann werden die Karten von 1 bis 55 gespielt. Das Spiel endet, wenn jemand 7 Pilis erreicht.',
    scoringHelp: 'Jeder Stich Abweichung von der Ansage kostet 1 Pili. Wer die wenigsten Pilis hat, gewinnt.',
  },
  presages: {
    name: 'Présages',
    summary:
      'Stichspiel in Teams mit Karten mit Fähigkeiten. Die Runde gewinnt das Team, von dem ein Mitglied einen Durchgang mit nur einer Karte beendet; zwei gewonnene Runden gewinnen die Partie.',
    scoringHelp: 'Das Spiel zählt keine Punkte: Tragt 1 Punkt für den Gewinner jeder Runde ein.',
  },
  punto: {
    name: 'Punto',
    summary:
      'Ihr legt Karten neben eine andere oder auf eine schwächere, um eure eigenen in eine Reihe zu bringen. Die erste vollständige Reihe gewinnt die Runde; zwei gewonnene Runden gewinnen die Partie.',
    scoringHelp: 'Das Spiel zählt keine Punkte: Tragt 1 Punkt für den Gewinner jeder Runde ein.',
  },
  babyfoot: {
    name: 'Tischfußball',
    summary:
      'Zwei Seiten, allein oder zu zweit, bewegen ihre Spielerstangen, um den Ball ins gegnerische Tor zu bringen. Ein Match folgt dem anderen; die Rangliste zählt die gewonnenen Matches.',
    scoringHelp:
      'Jedes Tor zählt 1. Das Match gewinnt die Seite, die zuerst die gewählte Zahl an Toren erreicht: 5 bei internationalen Wettkämpfen, wo man oft drei Sätze gewinnen muss, in Kneipen oft 10 oder 11. In Kneipen gelten manchmal Hausregeln, die in den Spielregeln gewählt werden: Das Demi (ein Tor von der Mittelfeldstange) kann bis zum nächsten Tor offen bleiben oder bestraft werden, und die Gamelle (ein Ball, der ins Tor geht und wieder herauskommt) nimmt der Seite, die sie erleidet, einen Punkt.',
  },
  'ping-pong': {
    name: 'Tischtennis',
    summary: 'Zwei Spieler spielen sich den Ball über das Netz zu. Ein Match folgt dem anderen; die Rangliste zählt die gewonnenen Matches.',
    scoringHelp:
      'Ein Satz geht bis 11 Punkte mit 2 Punkten Vorsprung. Der Aufschlag wechselt alle 2 Punkte, ab 10:10 nach jedem Punkt. Ein Match geht über 3, 5 oder 7 Gewinnsätze.',
  },
  petanque: {
    name: 'Boule',
    summary:
      'Zwei Teams werfen ihre Kugeln so nah wie möglich an die Zielkugel: einer gegen einen, zu zweit oder zu dritt. Das erste Team mit 13 Punkten gewinnt.',
    scoringHelp:
      'In jeder Aufnahme punktet nur ein Team: 1 Punkt je Kugel, die näher an der Zielkugel liegt als die beste gegnerische, höchstens 6, im Einzel 3. Geht die Zielkugel ins Aus und hat nur ein Team noch Kugeln, bekommt es 1 Punkt je noch nicht gespielter Kugel; sonst zählt die Aufnahme nicht.',
    variants: 'Manche Turniere werden bis 11 Punkte gespielt; das Ziel wird im Spieleditor eingestellt.',
  },
  molkky: {
    name: 'Mölkky',
    summary: 'Reihum wird ein Holzstab auf zwölf nummerierte Kegel geworfen. Wer zuerst genau 50 Punkte erreicht, gewinnt.',
    scoringHelp:
      'Fällt nur ein Kegel, zählt seine Zahl; fallen mehrere, zählt ihre Anzahl. Wer über 50 kommt, fällt auf 25 zurück. Drei Fehlwürfe in Folge: Der Spieler scheidet aus und fällt auf 0. Bleibt nur ein Spieler übrig, gewinnt er mit 50 Punkten.',
    variants: 'Manche Runden lassen den Spieler nach drei Fehlwürfen im Spiel, nur zurück auf 0. Das wird im Spieleditor gewählt.',
  },
  palet: {
    name: 'Bretonisches Palet',
    summary:
      'Gusseiserne Scheiben werden auf ein Brett geworfen, so nah wie möglich an den Meister, die kleine Scheibe, die zuerst geworfen wird. Das erste Team mit 12 Punkten gewinnt.',
    scoringHelp:
      'In jeder Runde punktet nur ein Team: 1 Punkt je Scheibe, die näher am Meister liegt als die beste gegnerische. Eine Scheibe auf dem Meister schlägt alle anderen. Bei gleichem Abstand punktet niemand.',
    variants: 'Bei Wettkämpfen gehen Finalspiele bis 15 Punkte; das Ziel wird im Spieleditor eingestellt.',
  },
  qwirkle: {
    name: 'Qwirkle',
    summary: 'Ihr legt Steine in Reihen gleicher Farbe oder gleicher Form. Das Spiel endet, wenn jemand seinen letzten Stein gelegt hat.',
    scoringHelp:
      'Jede gebildete oder verlängerte Reihe bringt 1 Punkt je Stein. Eine vollständige Reihe aus sechs Steinen (ein Qwirkle) zählt 12. Wer zuerst seine Hand leert, bekommt 6 Punkte extra.',
  },
  qwixx: {
    name: 'Qwixx',
    summary:
      'Würfelspiel mit Block: Ihr kreuzt Zahlen in vier farbigen Reihen an, immer von links nach rechts. Das Spiel endet nach vier Fehlwürfen eines Spielers oder zwei geschlossenen Reihen.',
    scoringHelp:
      'In jeder Reihe ergibt die Anzahl der Kreuze die Punkte: 1, 3, 6, 10, 15, 21, 28… (1 Kreuz = 1, 2 = 3, 3 = 6 usw.). Addiert die vier Reihen und zieht 5 je Fehlwurf ab.',
  },
  rummikub: {
    name: 'Rummikub',
    summary:
      'Ihr legt Reihen und Gruppen aus Zahlensteinen aus und ordnet dabei um, was schon auf dem Tisch liegt. Wer zuerst alles ablegt, gewinnt die Runde.',
    scoringHelp:
      'Die Verlierer bekommen die Summe ihrer restlichen Steine als Minuspunkte (Joker: 30). Der Gewinner bekommt die Summe dieser Strafpunkte als Pluspunkte.',
  },
  scrabble: {
    name: 'Scrabble',
    summary:
      'Ihr bildet mit euren Buchstaben Wörter auf dem Spielplan. Jedes Wort punktet nach seinen Buchstaben und den Prämienfeldern. Das Spiel endet, wenn der Beutel leer ist und jemand alle Buchstaben gelegt hat, oder wenn niemand mehr legen kann. Die höchste Summe gewinnt.',
    scoringHelp:
      'Addiert die Buchstabenwerte; Buchstaben- und Wortfelder zählen doppelt oder dreifach, nur in dem Zug, in dem darauf gelegt wird. Jedes gebildete oder verlängerte Wort zählt, und der Joker zählt 0, profitiert aber von Wortfeldern. Alle sieben Buchstaben auf einmal legen: +50. Am Ende zieht jeder den Wert seiner restlichen Buchstaben ab; wer fertig ist, addiert die der anderen, außer das Spiel endet blockiert.',
    variants:
      'Beim Duplicate-Scrabble spielen alle mit denselben Buchstaben und suchen den besten Zug. Turnierregeln verwenden die offizielle Wortliste und bestrafen unberechtigte Anfechtungen.',
  },
  'skull-king': {
    name: 'Skull King',
    summary:
      'Stichspiel über 10 Runden: In Runde N bekommt jeder N Karten und sagt an, wie viele Stiche er machen wird. Ihr müsst genau treffen. Die höchste Summe gewinnt.',
    scoringHelp:
      'Ansage erfüllt: 20 Punkte je angesagtem Stich, plus Boni (Fänge und Sonderkarten). Ansage verfehlt: −10 je Stich Abweichung. Ansage null: 10 × Rundennummer, wenn erfüllt, sonst derselbe Wert negativ.',
  },
  skyjo: {
    name: 'Skyjo',
    summary:
      'Jeder versucht, die niedrigste Kartenauslage zu haben. Eine Runde endet, wenn jemand alle seine Karten aufgedeckt hat; die Partie, wenn jemand 100 Punkte erreicht. Die niedrigste Summe gewinnt.',
    scoringHelp:
      'Am Ende der Runde addiert ihr die Karten eurer Auslage (von −2 bis 12). Drei gleiche Karten in einer Spalte werden abgelegt und zählen nicht. Hat derjenige, der die Runde beendet hat, nicht allein das niedrigste Ergebnis (Gleichstand reicht nicht), wird sein Rundenergebnis verdoppelt, wenn es positiv ist.',
  },
  'smile-life': {
    name: 'Smile Life',
    summary:
      'Ihr baut euer Leben aus Karten auf (Studium, Beruf, Liebe, Kinder…), während die anderen euch Fallen stellen. Alles wird am Ende gezählt.',
    scoringHelp: 'Addiert die Smileys auf den Karten, die vor euch liegen.',
  },
  'speed-bac': {
    name: 'Speed Bac',
    summary:
      'Stadt-Land-Fluss mündlich und gleichzeitig: Ihr werdet eure Buchstabenkarten los, indem ihr ein Wort zu den aufgedeckten Themen nennt. Das Spiel endet, wenn jemand 40 erreicht.',
    scoringHelp: 'Jeder Blitz auf den Karten, die auf der Hand bleiben, zählt 1 Strafpunkt. Die niedrigste Summe gewinnt.',
    variants: 'Express-Version: 3 Karten pro Spieler und Ziel 20.',
  },
  splendor: {
    name: 'Splendor',
    summary:
      'Ihr sammelt Edelsteine, um Entwicklungskarten zu kaufen und Adlige anzulocken. Erreicht jemand 15 Prestigepunkte, wird die Runde zu Ende gespielt.',
    scoringHelp: 'Addiert die Prestigepunkte eurer Karten und eurer Adligen (je 3).',
    tieBreak: 'Bei Gleichstand gewinnt, wer die wenigsten Entwicklungskarten gekauft hat.',
  },
  tarot: {
    name: 'Französisches Tarot',
    summary:
      'Stichspiel mit 78 Karten. In jedem Spiel sagt ein Spielnehmer einen Kontrakt an und spielt gegen die anderen; er muss eine Punktzahl erreichen, die von seinen bouts abhängt. Gespielt wird eine vereinbarte Anzahl von Spielen.',
    scoringHelp:
      'Nötige Punkte je nach bouts: 56 (keiner), 51 (1), 41 (2), 36 (3). Kontraktwert = (25 + Differenz) × Multiplikator: petite ×1, garde ×2, garde sans ×4, garde contre ×6. Addiert petit au bout (10 × Multiplikator) und die poignées (20, 30 oder 40). Jeder Verteidiger zahlt diesen Wert an den Spielnehmer oder bekommt ihn, wenn der Kontrakt verloren geht: Die Summe der Ergebnisse eines Spiels ist immer 0. Schlemm: +400 angesagt und erfüllt, +200 nicht angesagt, −200 angesagt und verfehlt; macht die Verteidigung alle Stiche, bekommt jeder Verteidiger 200 mehr. Ein halber Punkt geht immer an die Gewinnerseite.',
    variants:
      'Zu fünft ruft der Spielnehmer einen König und spielt mit seinem geheimen Partner, der ein Drittel seines Anteils bekommt (der Spielnehmer zwei Drittel). Liegt der gerufene König im Hund, spielt der Spielnehmer allein.',
  },
  'time-s-up': {
    name: 'Time’s Up!',
    summary:
      'Teamspiel: Ihr lasst Persönlichkeiten in drei Runden mit denselben Karten erraten. Frei beschreiben, dann ein einziges Wort, dann pantomimisch.',
    scoringHelp: 'In jeder Runde bekommt jedes Team 1 Punkt je erratener Karte.',
  },
  'train-mexicain': {
    name: 'Mexican Train',
    summary:
      'Domino: Jeder verlängert seinen Zug oder den gemeinsamen mexikanischen Zug. Eine Runde endet, wenn jemand alle seine Steine gelegt hat; mit einem Doppel-12-Spiel spielt ihr 13 Runden.',
    scoringHelp:
      'Am Ende der Runde zählt jeder die Augen seiner restlichen Steine. Die niedrigste Summe nach den 13 Runden gewinnt. Die Runde endet auch, wenn niemand mehr anlegen kann.',
    variants: 'Viele zählen die Doppel-Null 50 Punkte statt 0.',
  },
  uno: {
    name: 'Uno',
    summary:
      'Jeder versucht, seine Karten loszuwerden, indem er Farbe oder Zahl bedient. Wer als Erster keine Karten mehr hat, gewinnt die Runde. Wer zuerst 500 Punkte hat, gewinnt.',
    scoringHelp:
      'Der Gewinner der Runde bekommt den Wert der Karten, die die anderen noch haben: Zahlen nach Wert, +2, Richtungswechsel und Aussetzen 20 Punkte, Farbwahl und +4 50 Punkte. Die anderen bekommen 0. Bonuskarten mancher Ausgaben zählen 40 Punkte. Ist die letzte Karte eine +2 oder +4, zieht der nächste Spieler, bevor gezählt wird.',
    variants:
      'Sehr verbreitete Variante: Jeder zählt die Karten, die er noch auf der Hand hat, und wer zuerst 500 Punkte hat, verliert (stellt „Niedrigste Punktzahl gewinnt“ mit Ziel 500 ein). Viele Familien spielen auch ohne Punkte.',
  },
  'welcome-to': {
    name: 'Welcome To…',
    summary:
      'Zahlenspiel mit Block: Ihr nummeriert die Häuser von drei Straßen und wählt dabei aus gemeinsamen Kombinationen. Alles wird am Ende gezählt.',
    scoringHelp:
      'Unten auf dem Blatt stehen die Kategorien: Bebauungspläne, Parks, Pools, Zeitarbeitsfirmen, Siedlungen. Addiert sie und zieht die „bis“-Häuser und die abgelehnten Baugenehmigungen ab.',
  },
  wingspan: {
    name: 'Flügelschlag',
    summary: 'Ihr lockt Vögel in eure Naturschutzgebiete und kombiniert ihre Fähigkeiten über vier Runden. Alles wird am Ende gezählt.',
    scoringHelp: 'Addiert: Vogelpunkte, Bonuskarten, Rundenziele, 1 je Ei, 1 je Futter auf den Karten, 1 je Karte unter einem Vogel.',
  },
  yams: {
    name: 'Kniffel',
    summary:
      'Ihr würfelt mit fünf Würfeln bis zu dreimal, um Kombinationen zu erzielen, und tragt das Ergebnis dann in ein Feld eures Blocks ein. Nach 13 Runden gewinnt die höchste Summe.',
    scoringHelp:
      'Oberer Teil: Einser bis Sechser, ihr zählt die Würfel des gewählten Werts; 63 Punkte oder mehr bringen einen Bonus von 35. Unterer Teil: Dreierpasch und Viererpasch (Summe aller fünf Würfel), Full House 25, kleine Straße 30, große Straße 40, Kniffel 50, Chance (Summe der Würfel). In jeder Runde füllt ihr ein Feld eurer Wahl, mit null, wenn die Kombination fehlt; jedes Feld wird nur einmal benutzt. Jeder weitere Kniffel bringt 100, wenn das Kniffel-Feld schon auf 50 steht.',
    variants:
      'Die Werte des unteren Teils, der Bonus des oberen Teils und der Bonus für einen weiteren Kniffel variieren je nach Familie; manche Blöcke haben zusätzliche Felder (Minimum, Maximum…).',
  },
  cascadia: {
    name: 'Cascadia',
    summary: 'Ihr legt eine Landschaft aus Plättchen und siedelt darauf Tiere in Mustern an. Jede Person hat zwanzig Züge, dann wird alles gezählt.',
    scoringHelp:
      'Addiert: je Tier (Bär, Wapiti, Lachs, Bussard, Fuchs) die Wertung seiner Karte, das größte Gebiet jedes Lebensraums mit den Mehrheitsboni und 1 je übrigem Naturmarker.',
  },
  everdell: {
    name: 'Everdell',
    summary:
      'Ihr baut eine Stadt kleiner Waldtiere, indem ihr Arbeiter einsetzt und Karten ausspielt, Jahreszeit für Jahreszeit. Alles wird am Ende gezählt.',
    scoringHelp:
      'Addiert: den Wert der Karten eurer Stadt, eure Punktemarker, die Boni eurer Wohlstandskarten, die Reise und die erfüllten Ereignisse.',
  },
  'terraforming-mars': {
    name: 'Terraforming Mars',
    summary:
      'Jede Person führt einen Konzern, der den Mars bewohnbar macht, indem er Temperatur, Sauerstoff und Ozeane erhöht. Sind alle drei am Ziel, wird gezählt.',
    scoringHelp:
      'Addiert: euren Terraformwert, Auszeichnungen und Meilensteine, 1 je Grünfläche, 1 je Grünfläche neben jeder eurer Städte und die Punkte eurer Karten (manche ziehen Punkte ab).',
  },
};

/** Every catalogue game's name and guide in German. */
export default de;
