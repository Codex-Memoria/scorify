import type { GuideTranslations } from './types';

const it: GuideTranslations = {
  '10000': {
    name: '10.000',
    summary:
      'Gioco di dadi “rischia o fermati”: metti da parte i dadi che fanno punti e rilanci gli altri, rischiando di perdere tutto. Quando un giocatore arriva a 10.000, gli altri finiscono il giro.',
    scoringHelp:
      'Ogni 1 vale 100, ogni 5 vale 50. Tre dadi uguali valgono 100 × il loro valore (tre 1: 1.000). Un lancio senza alcun dado che fa punti fa perdere i punti del turno.',
    variants: 'Molti tavoli aggiungono combinazioni (scala, tre coppie) o richiedono un minimo per aprire.',
  },
  '2-pommes-3-pains': {
    name: '2 Pommes 3 Pains',
    summary:
      'Si annuncia ad alta voce il totale delle mele e poi dei pani visibili su tre mazzetti. La partita finisce quando il mazzo di pesca è vuoto.',
    scoringHelp: 'Chi sbaglia prende le carte al centro. Alla fine, conta 1 punto per carta presa: vince chi ne ha meno.',
  },
  '6-qui-prend': {
    name: '6... Le Prendi!',
    summary:
      'Tutti giocano una carta contemporaneamente; le carte si allineano in quattro file. Chi gioca la sesta carta di una fila la prende. La partita finisce quando qualcuno supera le 66 teste di toro; vince il totale più basso.',
    scoringHelp: 'Conta le teste di toro sulle carte prese durante la mano: è il tuo punteggio della mano, da sommare.',
  },
  '7-wonders-duel': {
    name: '7 Wonders Duel',
    summary:
      '7 Wonders per due: prendi carte da uno schieramento nel corso di tre ere. Puoi vincere subito per supremazia militare o scientifica; altrimenti si contano i punti alla fine.',
    scoringHelp:
      'Somma: edifici civili (blu), scientifici (verdi) e commerciali (gialli), gilde, meraviglie, gettoni progresso, 1 punto ogni 3 monete e i punti del tracciato militare.',
    variants:
      'Una vittoria militare o scientifica termina subito la partita: registrala terminando la partita. Con l’espansione Pantheon: i Grandi Templi sostituiscono le gilde e valgono 5, 12 o 21 punti per 1, 2 o 3 templi; Afrodite vale 9 punti, Astarte 1 per ogni moneta rimasta sulla sua carta. Con l’espansione Agora: ogni Camera del Senato che controlli vale da 1 a 3 punti; controllarle tutte e sei fa vincere subito.',
  },
  '7-wonders': {
    name: '7 Wonders',
    summary: 'Sviluppa la tua civiltà nel corso di tre ere scegliendo carte (draft). Si conta tutto alla fine.',
    scoringHelp:
      'Somma sette categorie: meraviglia, tesoro (1 punto ogni 3 monete), militare (gettoni), civili (blu), commerciali (gialli), scienza (verdi: ogni tipo di simbolo al quadrato, più 7 per ogni serie di tre simboli diversi) e gilde (viola).',
  },
  'aventuriers-du-rail': {
    name: 'Ticket to Ride',
    summary:
      'Prendi carte vagone per collegare città e completare i tuoi biglietti destinazione. La partita finisce quando a un giocatore restano quasi finiti i vagoni.',
    scoringHelp:
      'Ogni tratta vale in base alla lunghezza: 1, 2, 4, 7, 10 o 15 punti per 1–6 vagoni. Alla fine, un biglietto completato aggiunge il suo valore, uno fallito lo sottrae. Il percorso continuo più lungo vale 10.',
    tieBreak:
      'In caso di parità, vince chi ha completato più biglietti, poi chi ha il percorso più lungo; se la parità resta, la vittoria è condivisa.',
  },
  azul: {
    name: 'Azul',
    summary:
      'Scegli le piastrelle per decorare il tuo muro. Ogni piastrella posata fa punti in base alle vicine. La partita finisce dopo il turno in cui un giocatore completa una riga.',
    scoringHelp:
      'Una piastrella isolata vale 1; altrimenti conta le piastrelle collegate nella sua riga e nella sua colonna. Le piastrelle sul pavimento costano −1, −1, −2, −2, −2, −3, −3, ma il totale non scende mai sotto 0. Alla fine: 2 per riga, 7 per colonna, 10 per colore completo.',
    tieBreak: 'In caso di parità, vince chi ha completato più righe del proprio muro; se la parità resta, la vittoria è condivisa.',
  },
  belote: {
    name: 'Belote',
    summary:
      'Gioco di prese con 32 carte, di solito in due squadre da due. Chi prende la briscola deve fare più punti degli avversari. Vince la prima squadra che arriva a 1.000 punti.',
    scoringHelp:
      'Una smazzata vale 162 punti (compreso il dix de der), più 20 per belote-rebelote. Se chi ha preso fa meno della difesa, è « dedans »: la difesa segna tutti i 162. Capot (tutte le prese): 252 punti. In caso di parità 81-81 (litige), la difesa segna i suoi punti e quelli di chi ha preso vanno alla squadra che vince la smazzata successiva. Gli annunci (terza 20, quarta 50, quinta 100, poker da 100 a 200) contano per battere la difesa.',
    variants:
      'Molti giocano a 501 punti invece di 1.000. Non tutti i tavoli giocano con gli annunci; i poker di sette e di otto non contano. La federazione francese di belote gioca la belote classica senza annunci.',
  },
  briscola: {
    name: 'Briscola',
    summary:
      'Gioco di prese con 40 carte, un seme di briscola e nessun obbligo di rispondere al seme. Nel mazzo ci sono 120 punti: chi ne fa almeno 61 vince la mano. Vince la partita chi arriva per primo a 3 mani.',
    scoringHelp:
      'A fine mano conta le tue prese: asso 11, tre 10, re 4, cavallo 3, fante 2, le altre 0. Inserisci 1 per chi vince e 0 per gli altri; sul 60 pari nessuno segna.',
    variants:
      'In 4 o 6 si gioca in due squadre: attiva «Gioco a squadre» nelle impostazioni del gioco. Per una partita breve, imposta l’obiettivo a 2. Con le carte francesi la donna sostituisce il cavallo.',
  },
  burraco: {
    name: 'Burraco',
    summary:
      'Parente della canasta: a squadre si calano carte dello stesso valore e sequenze, e una combinazione di almeno sette carte è un burraco. Chi resta senza carte prende il pozzetto, una seconda mano di undici carte. La partita finisce quando una squadra supera i 2.000 punti; vince il totale più alto.',
    scoringHelp:
      'Somma le carte calate e togli quelle rimaste in mano: jolly 30, due (pinella) 20, asso 15, dall’8 al re 10, dal 3 al 7 5. Poi +200 per ogni burraco pulito, +150 per ogni burraco semipulito, +100 per ogni burraco sporco, +100 per la squadra che chiude, −100 per quella che non ha preso il pozzetto (0 se non l’ha preso nessuna). Una mano può quindi essere negativa.',
    variants:
      'Il burraco è semipulito con sette carte naturali in sequenza e una matta a un’estremità, oppure con sette carte dello stesso valore e una matta. Nei tornei si gioca un numero fisso di mani, senza obiettivo di punti. In 2 il conteggio è lo stesso.',
  },
  cabanga: {
    name: 'Cabanga',
    summary:
      'Svuota la mano giocando negli spazi tra i valori; aprire uno spazio permette agli altri di passarti carte. La partita finisce quando un giocatore arriva a 18.',
    scoringHelp: 'Ogni carta rimasta in mano costa 1 punto (valori 1–3 e 16–18), 2 punti (4–6 e 13–15) o 3 punti (7–12). Vince il totale più basso.',
  },
  canasta: {
    name: 'Canasta',
    summary:
      'Gioco di combinazioni a squadre, con due mazzi e quattro jolly: si calano carte dello stesso valore, e sette insieme fanno una canasta. Ne serve almeno una per chiudere la mano. La partita finisce quando una squadra arriva a 5.000 punti; vince il totale più alto.',
    scoringHelp:
      'Somma le carte calate e togli quelle rimaste in mano: jolly 50, asso e due 20, dall’8 al re 10, le altre 5. Poi +500 per ogni canasta pura, +300 per ogni canasta con un jolly o un due, +100 per chi chiude (+200 se cala tutta la mano in una volta) e +100 per ogni tre rosso (800 per tutti e quattro). Una squadra che non ha calato nulla toglie i suoi tre rossi.',
    variants:
      'In 2 o 3 ognuno gioca per sé: disattiva «Gioco a squadre» nelle impostazioni del gioco. La prima calata deve valere almeno 50 punti, 90 da un totale di 1.500 e 120 da 3.000. A una squadra con il totale negativo bastano 15 punti. La canasta moderna americana conta in modo diverso e si gioca a 8.500 punti.',
  },
  carcassonne: {
    name: 'Carcassonne',
    summary:
      'Posa tessere per costruire strade, città e monasteri, e piazzaci i tuoi seguaci. Si fanno punti durante la partita e alla fine, quando le tessere finiscono.',
    scoringHelp:
      'Strada completata: 1 punto per tessera. Città completata: 2 per tessera e 2 per stemma. Monastero circondato: 9. Alla fine, le costruzioni incomplete valgono 1 per tessera (e per stemma); ogni città completata dà 3 ai contadini che controllano il suo prato.',
  },
  cartographers: {
    name: 'Cartographers',
    summary: 'Disegna una mappa nel corso di quattro stagioni; ogni stagione, due obiettivi fanno punti.',
    scoringHelp:
      'Alla fine di ogni stagione, conta i suoi due obiettivi, aggiungi le tue monete e togli 1 per ogni casella vuota vicina a un mostro. Inserisci questo totale come turno della stagione.',
  },
  catan: {
    name: 'Catan',
    summary: 'Raccogli risorse per costruire strade, colonie e città. Il primo che arriva a 10 punti vittoria nel proprio turno vince subito.',
    scoringHelp:
      'Colonia 1 punto, città 2, strada più lunga 2, cavalleria più grande 2, carta punto vittoria 1. Inserisci il totale di tutti a ogni turno, oppure solo alla fine.',
  },
  'chateau-combo': {
    name: 'Château Combo',
    summary: 'Recluta personaggi per costruire un castello di carte 3 × 3 i cui effetti si combinano. Si conta tutto alla fine.',
    scoringHelp:
      'Ogni carta del tuo castello fa punti come indica il suo effetto (posizione, vicine, stemmi…). Una carta coperta non vale nulla. Somma tutto, più 1 punto per ogni chiave rimasta.',
  },
  chinchon: {
    name: 'Chinchón',
    summary:
      'Gioco di carte spagnolo: si scambiano le sette carte una alla volta per formare tris, poker e scale, poi si chiude quando restano pochi punti in mano. La partita finisce quando qualcuno supera i 100 punti; vince il totale più basso.',
    scoringHelp:
      'Ognuno segna il valore delle carte che non ha combinato; nel mazzo spagnolo da 40 carte il fante vale 8, il cavallo 9 e il re 10. Chi chiude con tutte e sette le carte combinate toglie 10 punti: inserisci −10. Tranne in quel caso, gli altri possono attaccare le carte rimaste alle combinazioni di chi chiude prima di contare.',
    variants:
      'A molti tavoli un chinchón, sette carte in fila dello stesso seme, vince subito la partita, qualunque sia il totale. Spesso, inoltre, chi supera 100 è eliminato e gli altri continuano: in quel caso togli l’obiettivo e chiudi tu la partita.',
  },
  codenames: {
    name: 'Codenames',
    summary: 'Due squadre: il capo spia di ogni squadra fa indovinare le proprie parole con un indizio alla volta, senza toccare l’assassino.',
    scoringHelp: 'Il gioco non ha punti: tocca la squadra che vince la mano e gioca quante mani vuoi.',
  },
  coinche: {
    name: 'Coinche',
    summary:
      'Belote con dichiarazioni, in due squadre da due. Le squadre dichiarano un contratto (da 80 a 180, o capot); la squadra che vince l’asta deve realizzarlo. Vince la prima squadra che arriva al totale concordato.',
    scoringHelp:
      'Contratto realizzato: la squadra segna il valore del contratto più i punti fatti; la difesa segna i suoi punti. Un capot fatto, dichiarato o no, vale per impostazione predefinita solo 250; le regole del gioco permettono di aggiungere i punti fatti. Contratto fallito: la difesa segna 160 più il valore del contratto. Con coinche i punti sono raddoppiati; con surcoinche, quadruplicati. Gli annunci (terza 20, quarta 50, quinta 100, poker da 100 a 200) aiutano a fare il contratto, e la squadra deve anche superare la difesa; per impostazione predefinita non vengono raddoppiati.',
    variants:
      'Il traguardo varia da tavolo a tavolo: 1.000, 1.500 o 2.000 punti. Anche il conteggio: alcuni tavoli segnano solo il contratto (non i punti fatti), o contano la coinche in modo diverso. Alcuni tavoli aggiungono i contratti Senza Atout e Tutto Atout. Per contare come la federazione francese di belote: contratto con coinche a 160, annunci moltiplicati e presi da chi vince, capot a 250 più il contratto, punti arrotondati alla decina.',
  },
  'crack-list': {
    name: 'Crack List',
    summary:
      'Un “nomi, cose, città” con le carte: gioca una carta lettera dicendo una parola del tema entro 20 secondi. Il primo che svuota la mano vince la mano.',
    scoringHelp: 'Il gioco non ha punti: inserisci 1 punto al vincitore di ogni mano.',
    variants: 'Le fonti differiscono sulla fine: 3 mani (vince chi ne ha vinte di più) o il primo che vince 3 mani.',
  },
  'dame-de-pique': {
    name: 'Cuori',
    summary:
      'Gioco di prese in cui si evitano i cuori e la donna di picche. La partita finisce quando qualcuno arriva a 100 punti; vince il totale più basso.',
    scoringHelp:
      'Ogni cuori preso vale 1 punto, la donna di picche 13. Se un giocatore prende tutti i cuori e la donna (cappotto), segna 0 e tutti gli altri 26 oppure, secondo il tavolo, toglie 26 dal proprio totale.',
    variants:
      'Scegli come conta il cappotto nelle varianti del gioco: +26 a ciascuno degli altri o −26 per chi lo fa. Il senso del passaggio e quando si possono giocare i cuori cambiano da tavolo a tavolo senza cambiare il conteggio. In 3 o 5 si tolgono alcune carte basse per dividere il mazzo. Alcuni tavoli tolgono 10 punti a chi prende il fante di quadri.',
  },
  darts: {
    name: 'Freccette',
    summary:
      'Ognuno lancia tre freccette a turno sul bersaglio e toglie i loro punti da un punteggio di partenza, quasi sempre 501. Vince chi arriva per primo esattamente a 0.',
    scoringHelp:
      'Un settore vale il suo numero, il doppio sull’anello esterno, il triplo sull’anello centrale. Il bull vale 25, il centro 50. L’ultima freccetta deve finire in un doppio o al centro: un turno che scende sotto 0, lascia 1 o arriva a 0 senza un doppio non conta.',
    variants:
      'Si gioca anche da 301 o 701. Alcuni tavoli chiedono di aprire con un doppio, o lasciano chiudere con qualsiasi freccetta, o con un doppio o un triplo («master»).',
  },
  dekal: {
    name: 'Dékal',
    summary: 'Costruisci una griglia di carte 4 × 4, facendo scorrere una carta a ogni turno. Si conta tutto alla fine.',
    scoringHelp:
      'Tutte le carte vicine (affiancate, non in diagonale) dello stesso valore si annullano; somma le altre carte. Vince il totale più basso.',
    tieBreak: 'In caso di parità, vince chi ha meno carte rimaste; se la parità resta, la vittoria è condivisa.',
    variants: 'Per una partita più lunga, gioca più mani finché un giocatore arriva a 100.',
  },
  dixit: {
    name: 'Dixit',
    summary:
      'Il narratore dà un indizio su una carta illustrata; gli altri propongono una carta adatta, poi tutti votano. La partita finisce quando un giocatore arriva a 30 punti.',
    scoringHelp:
      'Se tutti o nessuno trovano la carta del narratore: il narratore segna 0, gli altri 2. Altrimenti: il narratore e chi l’ha trovata segnano 3. Ogni giocatore segna anche 1 per ogni voto sulla sua carta (tranne il narratore).',
  },
  dominion: {
    name: 'Dominion',
    summary:
      'Costruisci il tuo mazzo comprando carte durante la partita. Finisce quando si esauriscono le province o tre pile; si conta tutto alla fine.',
    scoringHelp:
      'Conta le carte vittoria nel tuo mazzo: tenuta 1, ducato 3, provincia 6. Ogni maledizione vale −1. Alcune carte regno fanno punti (giardini…).',
  },
  doppelkopf: {
    name: 'Doppelkopf',
    summary:
      'Gioco di prese tedesco con 48 carte: i due giocatori che hanno una donna di fiori sono compagni, e gli altri lo scoprono solo giocando. Si gioca il numero di mani stabilito; vince il totale più alto.',
    scoringHelp:
      'I vincitori segnano il valore della mano, i perdenti lo stesso in negativo: la somma fa sempre 0. Conta 1 per la partita, 1 in più se vince la squadra senza donne di fiori, 2 per ogni annuncio Re o Contro (Kontra), 1 per ogni soglia mancata dai perdenti (90, 60, 30, nessuna presa) e 1 per ogni soglia annunciata. I bonus (volpe, Charlie, Doppelkopf) valgono 1 ciascuno, tranne in un solo. Da solo contro tre, il solista vince o perde il triplo.',
    variants:
      'In 5 chi dà le carte salta la mano e segna 0. Nei tornei si giocano 24 mani, con un solo obbligatorio a testa. Molti tavoli hanno regole proprie: mettetevi d’accordo prima di iniziare. Le varianti del gioco aggiungono le mani Bock, contate doppie.',
  },
  'duck-and-cover': {
    name: 'Duck & Cover',
    summary: 'Sposta le anatre chiamate per coprire una carta o tuffarti accanto. Tre mani.',
    scoringHelp:
      'Somma gli spruzzi visibili (da 1 a 5) sulle tue pile. Se finisci la mano con una sola pila, quel totale diventa negativo. Vince il totale più basso dopo 3 mani.',
    tieBreak: 'In caso di parità, vince chi ha meno carte visibili alla fine della 3ª mano; se la parità resta, la vittoria è condivisa.',
    variants: 'Varianti Competizione, Pressione (negativi raddoppiati nella 3ª mano) e Cooperativa.',
  },
  'flip-7': {
    name: 'Flip 7',
    summary:
      'Gioco “rischia o fermati”: gira le carte una alla volta, ma un doppione fa perdere tutto. La partita finisce dopo la mano in cui qualcuno arriva a 200 punti.',
    scoringHelp:
      'Somma le tue carte numero, raddoppiale se hai il ×2, poi aggiungi i modificatori (da +2 a +10). Sette numeri diversi: +15 punti. Un doppione: 0 per la mano.',
  },
  gwent: {
    name: 'Gwent',
    summary:
      'Un duello su tre file con una sola mano di dieci carte per tutta la partita; passa per fermare la mano. Due mani vinte vincono la partita.',
    scoringHelp: 'La mano va al giocatore le cui carte in tavola hanno la forza totale più alta: inserisci 1 punto per lui.',
  },
  harmonies: {
    name: 'Harmonies',
    summary:
      'Modella paesaggi con segnalini colorati per accogliere animali. La partita finisce quando la riserva si esaurisce o una plancia è quasi piena; si conta tutto alla fine.',
    scoringHelp: 'Somma i punti dei paesaggi (alberi, montagne, campi, edifici, acqua, come indicato sull’aiuto al giocatore) e delle carte animale.',
    variants:
      'Con l’espansione Crescendo: ogni Santuario completato vale 3 punti per segnalino adiacente di uno dei suoi due colori; ogni cubo Sussurro, 2 punti da solo sul suo spazio, 5 con un cubo animale.',
  },
  jungo: {
    name: 'Jungo',
    summary:
      'Non riordinare mai la tua mano; batti la combinazione in tavola con carte vicine tra loro nella tua mano. Il primo che svuota la mano vince la mano.',
    scoringHelp: 'Il gioco non ha punti: inserisci 1 punto al vincitore di ogni mano.',
    variants: 'Senza punti, il primo che svuota la mano vince la partita.',
  },
  kingdomino: {
    name: 'Kingdomino',
    summary: 'Costruisci un regno 5 × 5 con tessere domino. Si conta tutto alla fine.',
    scoringHelp:
      'Per ogni territorio (caselle collegate dello stesso terreno), moltiplica il numero di caselle per il numero di corone; un territorio senza corone vale 0. Somma tutti i tuoi territori.',
    variants: 'Regole avanzate: +10 se il castello è al centro, +5 se il regno è completo.',
  },
  klaverjas: {
    name: 'Klaverjas',
    summary:
      'Il parente olandese della belote, con 32 carte e due squadre da due: chi sceglie la briscola deve fare più della metà dei punti. Si giocano 16 mani; vince il totale più alto.',
    scoringHelp:
      'Una mano vale 162 punti, di cui 10 per l’ultima presa, più gli annunci (roem): scala di tre 20, di quattro 50, re e donna di briscola 20, quattro carte uguali 100 (fanti 200 a molti tavoli) e 100 se la squadra che ha scelto la briscola fa tutte le prese. Se non fa più dell’altra, segna 0 e gli avversari prendono tutto, annunci compresi.',
    variants:
      'Alcuni tavoli giocano a 1.500 punti invece di 16 mani: imposta l’obiettivo e togli il numero di mani. Quando una squadra contra (kraken), chi vince prende tutti i punti della mano, raddoppiati. Nelle varianti del gioco scegli se quattro fanti valgono 100 o 200, se il contro moltiplica anche gli annunci e se un capot della difesa vale 100.',
  },
  'le-baron': {
    name: 'Le Baron',
    summary: 'Gioca le tue carte in cinque file; la sesta carta, o la sesta testa di un colore, ti fa prendere la fila. Si conta tutto alla fine.',
    scoringHelp: '1 punto di penalità per ogni testa di toro presa (le carte Barone valgono 6). Vince il totale più basso.',
    variants: 'Variante: le teste contano in positivo e vince il totale più alto.',
  },
  'les-cinq-rois': {
    name: 'Les Cinq Rois',
    summary: 'Ramino a cinque semi: la mano cresce di una carta a ogni smazzata (da 3 a 13 carte) e il jolly cambia. Undici smazzate in tutto.',
    scoringHelp:
      'Chi cala tutto segna 0. Gli altri contano le carte rimaste: da 3 a 10 al loro valore, fante 11, donna 12, re 13, jolly della smazzata 20, joker 50.',
    variants: 'Partita rapida: inizia da una smazzata successiva.',
  },
  'level-8': {
    name: 'Level 8',
    summary: 'Completa otto combinazioni obbligatorie, una dopo l’altra. Il primo che finisce il livello 8 vince.',
    scoringHelp: 'Il tuo punteggio è il tuo livello. A ogni mano: +2 a chi svuota la mano, +1 a chi ha calato la sua combinazione, 0 altrimenti.',
  },
  ligretto: {
    name: 'Ligretto',
    summary:
      'Gioco di velocità: tutti giocano carte al centro contemporaneamente, in sequenze di colore. La mano si ferma quando un giocatore ha svuotato il suo mazzo Ligretto.',
    scoringHelp: 'Ogni carta giocata al centro vale 1 punto; ogni carta rimasta nel tuo mazzo Ligretto costa 2.',
  },
  'love-letter': {
    name: 'Love Letter',
    summary: 'Ognuno ha una sola carta: pesca, giocane una ed elimina i rivali. L’ultimo in gioco, o chi ha la carta più alta, vince la mano.',
    scoringHelp:
      'Il vincitore della mano riceve un gettone favore (inserisci 1 punto). Nell’edizione 2019, la Spia dà un gettone in più all’unico giocatore che l’ha giocata o scartata.',
    variants: 'Gettoni necessari in base ai giocatori: 6 in 2, 5 in 3, 4 in 4, 3 in 5 o 6.',
  },
  'maudit-mot-dit': {
    name: 'Maudit Mot Dit',
    summary: 'Fai indovinare una parola con un numero esatto di indizi di una parola. Ognuno dà indizi due volte.',
    scoringHelp:
      'Indovinata esattamente al numero di indizi annunciato: chi indovina e chi dà gli indizi segnano ciascuno quel numero. Indovinata prima: segna solo chi indovina. Alla fine, Sfortuna −1 e Maledizione −4.',
  },
  rami: {
    name: 'Ramino',
    summary:
      'Gioco di combinazioni con due mazzi: si calano tris, poker e scale per restare senza carte per primi, il che chiude la mano. La partita finisce quando qualcuno arriva a 1.000 punti; vince il totale più basso.',
    scoringHelp:
      'Chi è rimasto senza carte segna 0. Gli altri contano quelle che hanno ancora: dal 2 al 10 il loro valore, le figure 10, l’asso 11, il jolly 20.',
    variants:
      'A seconda dei tavoli, chi non ha ancora calato nulla segna 100, una mano calata tutta in una volta raddoppia i punti degli altri, e il jolly vale 25 o 50. Anche l’obiettivo varia: cambialo prima della partita, oppure fissa un numero di mani.',
  },
  scopa: {
    name: 'Scopa',
    summary:
      'Con una carta della mano si prende dal tavolo una carta dello stesso valore, o più carte che insieme lo formano. Chi libera il tavolo in un colpo fa scopa. La partita finisce quando qualcuno arriva a 11 punti; vince il totale più alto.',
    scoringHelp:
      'A ogni mano: 1 punto per scopa, 1 per le carte, 1 per i denari (o i quadri), 1 per il settebello e 1 per la primiera. In caso di parità nessuno segna il punto. Primiera: somma la tua carta migliore di ogni seme (7: 21, 6: 18, asso: 16, 5: 15, 4: 14, 3: 13, 2: 12, figura: 10). Per la primiera serve almeno una carta di ogni seme. Prendere le ultime carte della mano non vale come scopa.',
    variants:
      'In 4 o 6 si gioca in due squadre: attiva «Gioco a squadre» nelle impostazioni del gioco. Alcuni tavoli giocano a 16 o 21 punti. In caso di parità alla fine, si gioca un’altra mano.',
  },
  skat: {
    name: 'Skat',
    summary:
      'Il grande gioco di prese tedesco, con 32 carte: dopo la dichiarazione, un giocatore da solo annuncia il contratto contro gli altri due. Si gioca il numero di mani stabilito; vince il totale più alto.',
    scoringHelp:
      'Segna solo il dichiarante. Valore del contratto: quadri 9, cuori 10, picche 11, fiori 12 o grand 24, moltiplicato per il numero di matadores (le briscole più alte in fila, presenti o assenti) più 1, e un altro 1 per ciascuno: mano, Schneider (30 punti o meno per chi perde), capot (Schwarz) e i loro annunci. Null (non fare prese): 23, mano 35, scoperto 46, scoperto mano 59. Contratto perso: si toglie il doppio.',
    variants:
      'In 4 chi dà le carte salta la mano e segna 0. Nei tornei si giocano 48 mani in 4 e 36 in 3. Non c’è un obiettivo: fissa il numero di mani prima della partita, oppure fermati quando vuoi. Le varianti del gioco aggiungono il contro e i punti da torneo. Un Ramsch si inserisce a mano.',
  },
  sueca: {
    name: 'Sueca',
    summary:
      'Il gioco di carte più giocato in Portogallo, con 40 carte e due squadre da due: bisogna prendere più di 60 dei 120 punti del mazzo. Vince la prima squadra che arriva a 4 giochi.',
    scoringHelp:
      'Conta le tue prese: asso 11, sette 10, re 4, fante 3, donna 2, le altre 0. La squadra che supera 60 segna 1 gioco, 2 da 91 punti in su, 4 se fa tutte le prese. Sul 60 pari nessuno segna, e la mano successiva vale 1 gioco in più.',
  },
  triominos: {
    name: 'Triominos',
    summary:
      'Domino a triangolo: si posano le tessere facendo coincidere i numeri dei lati in comune. In 2 ognuno prende 9 tessere, in 3 o 4 ne prende 7. Spesso si giocano più mani, fino a 400 punti.',
    scoringHelp:
      'Ogni tessera posata vale la somma dei suoi tre numeri; ponte +40, esagono +50, doppio esagono +60, triplo esagono +70. Ogni tessera pescata costa 5 punti, e 10 in più se dopo 3 pescate non si può ancora giocare; con la riserva vuota si passa senza penalità. Chi svuota il leggio segna 25 punti più i numeri rimasti sui leggii degli altri; se la partita è bloccata, ognuno toglie i numeri delle proprie tessere. Segnate il totale di ciascuno a fine mano.',
    variants:
      'La prima tessera e alcuni bonus cambiano secondo l’edizione (Classic, Deluxe, famiglia). Senza punteggio obiettivo, una sola mano decide il vincitore.',
  },
  'uno-flip': {
    name: 'Uno Flip',
    summary:
      'Uno a due facce: la carta Flip gira tutte le carte, dal lato chiaro al lato scuro, molto più duro. Vince chi arriva per primo a 500 punti.',
    scoringHelp:
      'Il vincitore della mano segna le carte rimaste agli altri, contate sul lato su cui è finita la mano. Lato chiaro: numeri al loro valore, +1 10, Cambio giro, Salta e Flip 20, jolly 40, jolly +2 50. Lato scuro: +5, Cambio giro e Flip 20, Salta tutti 30, jolly 40, jolly pesca colore 60.',
    variants:
      'Variante del regolamento: ognuno conta le carte rimaste nella propria mano e, quando qualcuno arriva a 500 punti, vince il totale più basso (scegli «Vince il punteggio più basso»).',
  },
  'uno-no-mercy': {
    name: 'Uno No Mercy',
    summary:
      'Uno senza pietà: carte +6 e +10, penalità che si sommano, il 7 per scambiare la mano e lo 0 per far girare le mani. Chi ha 25 carte in mano è eliminato.',
    scoringHelp:
      'Il regolamento non conta punti: vince la mano chi finisce le carte per primo, o l’ultimo ancora in gioco. Segnate 1 punto per mano vinta.',
    variants:
      'Alcuni tavoli contano le carte rimaste ai perdenti, come a Uno. Una partita più morbida toglie l’eliminazione a 25 carte. Secondo l’edizione si gioca da 2 a 6 o da 2 a 8.',
  },
  kems: {
    name: 'Kems',
    summary:
      'Gioco di carte a squadre: ognuno cerca di riunire quattro carte dello stesso valore e lo fa capire al partner con un segnale segreto concordato prima. Il partner grida «Kems»; gli avversari che hanno visto il segnale gridano «Contro-Kems».',
    scoringHelp:
      'Un Kems o un Contro-Kems giusto dà 1 punto alla squadra che lo chiama, un doppio Kems (i due partner hanno ciascuno un poker) 2 punti. Una chiamata sbagliata dà 1 punto agli avversari.',
    variants:
      'Non c’è un obiettivo ufficiale: 5 punti vanno bene per una prima partita. In 6 o 8 si gioca in 3 o 4 squadre. Variante KEMPS: la squadra che perde una mano prende una lettera, e la prima a scrivere KEMPS perde (scegli «Vince il punteggio più basso» con l’obiettivo 5). Alcuni tavoli danno 2 punti per un Kems e 4 per un doppio Kems.',
  },
  manille: {
    name: 'Manille',
    summary:
      'Gioco di prese con 32 carte in due squadre da due, in cui il dieci, la manille, è la carta più alta. Ogni mano vale 68 punti; segna solo la squadra che ne fa più di 34.',
    scoringHelp:
      'Dieci 5, asso 4, re 3, donna 2, fante 1, più 1 punto per presa: 68 per mano. La squadra vincente segna i punti sopra 34 (42 a 26: 8 punti), raddoppiati senza briscola. Sul 34-34 la mano non conta.',
    variants:
      'Non c’è un obiettivo ufficiale: fissatene uno prima della partita nelle impostazioni del gioco. La manille si gioca muta, parlata o coinchée; i contratti della coinchée non sono gestiti dal calcolatore. Contro e surcontro si attivano nelle varianti del gioco.',
  },
  'mille-bornes': {
    name: 'Mille Bornes',
    summary:
      'Corsa automobilistica a carte: si posano chilometri per arrivare esattamente a 1000, si frenano gli avversari (stop, foratura…) e ci si protegge con le carte di protezione. La partita si gioca in più mani, fino a 5.000 punti.',
    scoringHelp:
      'A ogni mano: 1 punto per km, 100 per carta di protezione (+300 per tutte e quattro) e 300 per coup fourré. La parte che arriva a 1000 km segna 400 in più, +300 per l’azione ritardata (mazzo finito), +300 per il viaggio sicuro (nessuna carta da 200 km) e +500 per lo shutout (gli avversari non hanno km).',
    variants: 'In 4 si gioca spesso in due squadre da due, in 6 in tre squadre: attiva «Gioco a squadre» nelle impostazioni del gioco.',
  },
  'mille-sabords': {
    name: 'Pirati!',
    summary:
      'Gioco di dadi pirata: rilancia finché osi, ma tre teschi fanno perdere tutto. Quando un giocatore arriva a 6.000 punti, gli altri giocano un ultimo turno.',
    scoringHelp:
      'Serie di facce uguali: 3 = 100, 4 = 200, 5 = 500, 6 = 1.000, 7 = 2.000, 8 = 4.000. Ogni diamante e moneta vale 100 in più. Forziere pieno (tutti i dadi fanno punti): +500. La carta pescata modifica il turno (pirata ×2, isola dei teschi…).',
  },
  mito: {
    name: 'Mito',
    summary:
      'Gioco in cui ci si libera delle carte e barare è permesso, sotto l’occhio del Guardiano. Si giocano tante mani quanti sono i giocatori.',
    scoringHelp:
      'Quando un giocatore svuota la mano, gli altri contano le loro carte: 1 punto per carta grigia, 5 per carta azione, 10 per Mito. Vince il totale più basso.',
  },
  moustache: {
    name: 'Moustache',
    summary: 'Gioco di prese a squadre ricomposte a ogni mano; ogni mano si aggiunge una nuova regola. Quattro mani, un solo vincitore individuale.',
    scoringHelp:
      'La squadra con più stelle vince la mano e ciascun membro pesca un gettone Coppa: inserisci il valore del gettone. Vince il totale più alto dopo 4 mani.',
  },
  'mouton-mouton': {
    name: 'Mouton-Mouton',
    summary: 'I compagni completano la stessa frase nello stesso momento e devono dire la stessa parola.',
    scoringHelp:
      'Ogni risposta uguale fa vincere una carta; metti al sicuro le carte o continua, e un errore fa perdere quelle non messe al sicuro. Inserisci le carte vinte da ogni squadra.',
    variants: 'Versione rapida: vince la prima squadra che arriva a 7 carte.',
  },
  odin: {
    name: 'Odin',
    summary:
      'Gioco in cui ci si libera delle carte: gioca un valore più alto di quello in tavola, poi riprendi una delle carte che c’erano. La partita finisce dopo la mano in cui un giocatore arriva a 15.',
    scoringHelp: 'Chi svuota la mano segna 0; gli altri segnano 1 punto per carta rimasta. Vince il totale più basso.',
    variants: 'Il traguardo può essere 10, 20 o più, oppure una sola mano.',
  },
  papayoo: {
    name: 'Papayoo',
    summary:
      'Gioco di prese in cui si evita di prendere punti. Un seme speciale, il Payoo, vale punti, e un 7 estratto a caso costa caro. Vince il totale più basso. Il numero di mani si decide prima di iniziare.',
    scoringHelp:
      'Ogni Payoo preso vale il suo valore (da 1 a 20). Il 7 del seme estratto per la mano (il Papayoo) vale 40 punti. Una mano distribuisce 250 punti in totale. Se una mano non fa 250, c’è un errore di conteggio.',
    variants:
      'Una partita di 4 mani dura circa 30 minuti: imposta il numero di mani all’inizio della partita. In 7 o 8 si tolgono le quattro carte «1» prima di distribuire.',
  },
  'pili-pili': {
    name: 'Pili Pili',
    summary:
      'Gioco di prese: ognuno dichiara quante prese farà, poi si giocano le carte da 1 a 55. La partita finisce quando un giocatore arriva a 7 Pili.',
    scoringHelp: 'Ogni presa di scarto rispetto alla dichiarazione costa 1 Pili. Vince chi ha meno Pili.',
  },
  presages: {
    name: 'Présages',
    summary:
      'Gioco di prese a squadre con carte potere. La mano va alla squadra di cui un membro finisce un turno con una sola carta; due mani vinte vincono la partita.',
    scoringHelp: 'Il gioco non ha punti: inserisci 1 punto al vincitore di ogni mano.',
  },
  punto: {
    name: 'Punto',
    summary:
      'Posa carte accanto a un’altra o sopra una più bassa per allineare le tue. La prima linea completa vince la mano; due mani vinte vincono la partita.',
    scoringHelp: 'Il gioco non ha punti: inserisci 1 punto al vincitore di ogni mano.',
  },
  babyfoot: {
    name: 'Calcio balilla',
    summary:
      'Due squadre, da sole o in coppia, manovrano le stecche dei giocatori per mandare la palla nella porta avversaria. Le partite si susseguono; la classifica conta le partite vinte.',
    scoringHelp:
      'Ogni gol vale 1. Vince la partita la squadra che arriva per prima al numero di gol scelto: 5 nelle gare internazionali, dove spesso bisogna vincere tre set, spesso 10 o 11 nei bar. Nei bar a volte si gioca con regole della casa, da scegliere nelle regole della partita: il demi (gol segnato dall’asta dei mediani) può restare in sospeso fino al gol successivo o essere penalizzato, e la gamelle (palla che entra in porta e ne esce) toglie un punto alla squadra che la subisce.',
  },
  'ping-pong': {
    name: 'Ping-pong',
    summary: 'Due giocatori si rimandano la pallina oltre la rete. Le partite si susseguono; la classifica conta le partite vinte.',
    scoringHelp:
      'Un set si vince a 11 punti con 2 di scarto. Il servizio cambia ogni 2 punti, e a ogni punto dal 10–10. La partita si gioca su 3, 5 o 7 set.',
  },
  petanque: {
    name: 'Pétanque',
    summary:
      'Due squadre lanciano le bocce il più vicino possibile al pallino: uno contro uno, in coppia o in terna. Vince la prima squadra a 13 punti.',
    scoringHelp:
      'A ogni mano segna una sola squadra: 1 punto per boccia più vicina al pallino della migliore boccia avversaria, al massimo 6, 3 nell’individuale. Se il pallino esce dal gioco e una sola squadra ha ancora bocce, segna 1 punto per boccia da giocare; altrimenti la mano è nulla.',
    variants: 'Alcune gare si giocano a 11 punti; l’obiettivo si imposta nell’editor del gioco.',
  },
  molkky: {
    name: 'Mölkky',
    summary: 'A turno si lancia un bastone di legno contro dodici birilli numerati. Vince chi arriva per primo a 50 punti esatti.',
    scoringHelp:
      'Un solo birillo caduto vale il suo numero; più birilli valgono quanti ne sono caduti. Superare 50 fa tornare a 25. Tre lanci mancati di fila eliminano il giocatore, che torna a 0. Se resta un solo giocatore, vince con 50 punti.',
    variants: 'Alcuni tavoli tengono in gioco chi manca tre lanci: torna solo a 0. Si sceglie nell’editor del gioco.',
  },
  palet: {
    name: 'Palet bretone',
    summary:
      'Si lanciano dischi di ghisa su una tavola, il più vicino possibile al maestro, il dischetto lanciato per primo. Vince la prima squadra a 12 punti.',
    scoringHelp:
      'A ogni mano segna una sola squadra: 1 punto per disco più vicino al maestro del miglior disco avversario. Un disco sopra il maestro batte tutti gli altri. A parità di distanza nessuno segna.',
    variants: 'In gara le finali si giocano a 15 punti; l’obiettivo si imposta nell’editor del gioco.',
  },
  qwirkle: {
    name: 'Qwirkle',
    summary: 'Posa tessere in linee di un solo colore o di una sola forma. La partita finisce quando un giocatore ha posato la sua ultima tessera.',
    scoringHelp:
      'Ogni linea creata o allungata vale 1 punto per tessera. Una linea completa di sei (un Qwirkle) vale 12. Il primo che svuota la mano segna 6 in più.',
  },
  qwixx: {
    name: 'Qwixx',
    summary:
      'Gioco di dadi “tira e scrivi”: barra i numeri in quattro righe colorate, sempre da sinistra a destra. La partita finisce dopo la quarta penalità di un giocatore o quando due righe sono chiuse.',
    scoringHelp:
      'Per ogni riga, il numero di crocette dà i punti: 1, 3, 6, 10, 15, 21, 28… (1 crocetta = 1, 2 = 3, 3 = 6, e così via). Somma le quattro righe e togli 5 per ogni penalità.',
  },
  rummikub: {
    name: 'Rummikub',
    summary: 'Cala scale e gruppi di tessere numerate, riorganizzando ciò che è già in tavola. Il primo che cala tutto vince la mano.',
    scoringHelp:
      'I perdenti segnano in negativo la somma delle tessere rimaste (jolly: 30). Il vincitore segna in positivo la somma di queste penalità.',
  },
  scrabble: {
    name: 'Scrabble',
    summary:
      'Forma parole sul tabellone con le tue tessere lettera. Ogni parola vale in base alle lettere e alle caselle premio. La partita finisce quando il sacchetto è vuoto e qualcuno ha posato tutte le lettere, o quando nessuno può più giocare. Vince il totale più alto.',
    scoringHelp:
      'Somma i valori delle lettere; le caselle lettera e parola contano doppio o triplo, solo nel turno in cui ci si posa sopra. Conta ogni parola formata o allungata, e il jolly vale 0 ma sfrutta le caselle parola. Usare tutte e sette le tessere in una volta: +50. Alla fine ognuno toglie le lettere rimaste; chi ha finito aggiunge quelle degli altri, tranne se la partita finisce bloccata.',
    variants:
      'Nello Scrabble Duplicato tutti giocano le stesse lettere e cercano la mossa migliore. Le regole da torneo usano l’elenco ufficiale delle parole e penalizzano le contestazioni sbagliate.',
  },
  'skull-king': {
    name: 'Skull King',
    summary:
      'Gioco di prese in 10 mani: nella mano N, ognuno riceve N carte e dichiara quante prese farà. Bisogna fare esattamente la dichiarazione. Vince il totale più alto.',
    scoringHelp:
      'Dichiarazione riuscita: 20 punti per presa dichiarata, più i bonus (catture e carte speciali). Dichiarazione mancata: −10 per ogni presa di scarto. Dichiarazione zero: 10 × numero della mano se riuscita, altrimenti lo stesso valore in negativo.',
  },
  skyjo: {
    name: 'Skyjo',
    summary:
      'Ognuno cerca di finire con la griglia di carte più bassa. Una mano si ferma quando un giocatore ha girato tutte le sue carte; la partita finisce quando qualcuno arriva a 100 punti. Vince il totale più basso.',
    scoringHelp:
      'A fine mano, somma le carte della tua griglia (da −2 a 12). Tre carte uguali in una colonna vengono scartate e non contano. Se chi ha chiuso la mano non è l’unica persona con il punteggio più basso, pareggi compresi,, il suo punteggio della mano raddoppia se positivo.',
  },
  'smile-life': {
    name: 'Smile Life',
    summary: 'Costruisci la tua vita a carte (studi, lavoro, amore, figli…) mentre gli altri ti tendono trappole. Si conta tutto alla fine.',
    scoringHelp: 'Somma i sorrisi indicati sulle carte davanti a te.',
  },
  'speed-bac': {
    name: 'Speed Bac',
    summary:
      'Un “nomi, cose, città” orale e simultaneo: liberati delle tue carte lettera dicendo una parola per i temi scoperti. La partita finisce quando un giocatore arriva a 40.',
    scoringHelp: 'Ogni fulmine sulle carte rimaste in mano vale 1 punto di penalità. Vince il totale più basso.',
    variants: 'Versione rapida: 3 carte a testa e un traguardo di 20.',
  },
  splendor: {
    name: 'Splendor',
    summary: 'Raccogli gemme per comprare carte sviluppo e attirare i nobili. Quando un giocatore arriva a 15 punti prestigio, si finisce il giro.',
    scoringHelp: 'Somma i punti prestigio delle tue carte e dei nobili (3 ciascuno).',
    tieBreak: 'In caso di parità, vince chi ha comprato meno carte sviluppo.',
  },
  tarot: {
    name: 'Tarocchi francesi',
    summary:
      'Gioco di prese con 78 carte. A ogni smazzata, un giocatore (il preneur) dichiara un contratto e gioca contro gli altri; gli serve un numero di punti che dipende da quanti bouts (oudlers) possiede. Si gioca un numero concordato di smazzate.',
    scoringHelp:
      'Punti necessari in base ai bouts: 56 (nessuno), 51 (1), 41 (2), 36 (3). Punteggio del contratto = (25 + differenza) × moltiplicatore: petite ×1, garde ×2, garde sans ×4, garde contre ×6. Aggiungi il petit au bout (10 × moltiplicatore) e le poignées (20, 30 o 40). Ogni difensore paga questo punteggio al preneur, o lo riceve se il contratto fallisce: i punteggi di una smazzata sommano sempre a 0. Chelem: +400 annunciato e fatto, +200 non annunciato, −200 annunciato e fallito; se la difesa fa tutte le prese, ogni difensore riceve 200 in più. Un mezzo punto va sempre alla parte vincente.',
    variants:
      'In 5 giocatori, il preneur chiama un re e gioca con un compagno segreto, che riceve un terzo della quota (il preneur due terzi). Se il re chiamato è nel cane, chi prende gioca da solo.',
  },
  'time-s-up': {
    name: 'Time’s Up!',
    summary:
      'Gioco a squadre: fai indovinare alla tua squadra nomi famosi in tre manche con le stesse carte. Descrizione libera, poi una sola parola, poi mimo.',
    scoringHelp: 'A ogni manche, ogni squadra segna 1 punto per carta indovinata.',
  },
  'train-mexicain': {
    name: 'Treno messicano',
    summary:
      'Domino: allunga il tuo treno o il treno messicano comune. Una mano si ferma quando un giocatore ha posato tutte le sue tessere; con un set doppio 12, si giocano 13 mani.',
    scoringHelp:
      'A fine mano, ognuno somma i punti delle tessere rimaste. Vince il totale più basso dopo 13 mani. La mano finisce anche quando nessuno può più giocare.',
    variants: 'Molti contano il doppio bianco 50 punti invece di 0.',
  },
  uno: {
    name: 'Uno',
    summary:
      'Ognuno cerca di liberarsi delle carte abbinando colore o numero. Il primo che resta senza carte vince la mano. Vince il primo che arriva a 500 punti.',
    scoringHelp:
      'Il vincitore della mano segna le carte rimaste in mano agli altri: numeri al loro valore, Pesca Due, Cambio Giro e Stop 20 punti, Jolly e Jolly Pesca Quattro 50 punti. Gli altri segnano 0. Le carte bonus di alcune edizioni valgono 40 punti. Se l’ultima carta è un Pesca Due o un Jolly Pesca Quattro, il giocatore successivo pesca prima del conteggio.',
    variants:
      'Una variante diffusa: ognuno conta le carte rimaste nella propria mano, e il primo che arriva a 500 punti perde (imposta « Vince il punteggio più basso » con traguardo 500). Molte famiglie giocano anche senza punti.',
  },
  'welcome-to': {
    name: 'Welcome To…',
    summary: 'Gioco “gira e scrivi”: numera le case di tre strade scegliendo tra combinazioni comuni. Si conta tutto alla fine.',
    scoringHelp:
      'In fondo al foglio sono elencate le categorie: progetti urbanistici, parchi, piscine, agenzie interinali, quartieri. Sommale e togli le case bis e i permessi rifiutati.',
  },
  wingspan: {
    name: 'Wingspan',
    summary: 'Attira uccelli nelle tue riserve naturali e combina i loro poteri in quattro turni. Si conta tutto alla fine.',
    scoringHelp:
      'Somma: punti degli uccelli, carte bonus, obiettivi di fine turno, 1 per uovo, 1 per cibo conservato sulle carte, 1 per carta infilata sotto un uccello.',
  },
  yams: {
    name: 'Yahtzee',
    summary:
      'Lancia cinque dadi fino a tre volte per fare combinazioni, poi scrivi il risultato in una casella del tuo foglio. Dopo 13 turni, vince il totale più alto.',
    scoringHelp:
      'Sezione superiore: dagli uno ai sei, conta i dadi di quel valore; 63 o più dà un bonus di 35 punti. Sezione inferiore: tris e poker (somma dei cinque dadi), full 25, scala piccola 30, scala grande 40, Yahtzee 50, chance (somma dei dadi). A ogni turno riempi una casella a scelta, con zero se manca la combinazione; ogni casella si usa una sola volta. Ogni Yahtzee in più dà 100, se la casella Yahtzee vale già 50.',
    variants:
      'I valori della sezione inferiore, il bonus della superiore e il bonus per uno Yahtzee in più variano da famiglia a famiglia; alcuni fogli aggiungono caselle (minimo, massimo…).',
  },
  cascadia: {
    name: 'Cascadia',
    summary:
      'Si compone un paesaggio con le tessere e vi si sistemano gli animali secondo degli schemi. Ognuno gioca venti turni, poi si conta tutto.',
    scoringHelp:
      'Sommate: il punteggio di ogni animale (orso, wapiti, salmone, falco, volpe) secondo la sua carta, l’area più grande di ogni habitat con i bonus di maggioranza e 1 per ogni gettone natura rimasto.',
  },
  everdell: {
    name: 'Everdell',
    summary:
      'Si costruisce una città di animaletti del bosco piazzando lavoratori e giocando carte, stagione dopo stagione. Si conta tutto alla fine.',
    scoringHelp:
      'Sommate: il valore delle carte della vostra città, i segnalini punti, i bonus delle carte prosperità, il viaggio e gli eventi realizzati.',
  },
  'terraforming-mars': {
    name: 'Terraforming Mars',
    summary:
      'Ognuno guida una corporazione che rende abitabile Marte alzando temperatura, ossigeno e oceani. Quando tutti e tre sono al massimo, si contano i punti.',
    scoringHelp:
      'Sommate: il grado di terraformazione, riconoscimenti e traguardi, 1 per area verde, 1 per area verde accanto a ogni vostra città e i punti delle carte (alcune ne tolgono).',
  },
};

/** Every catalogue game's name and guide in Italian. */
export default it;
