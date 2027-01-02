import type { GuideTranslations } from './types';

const es: GuideTranslations = {
  '10000': {
    name: '10.000',
    summary:
      'Juego de dados de arriesgar o plantarse: se apartan los dados que puntúan y se relanzan los demás, con el riesgo de perderlo todo. Cuando un jugador llega a 10.000, los demás terminan la ronda.',
    scoringHelp:
      'Cada 1 vale 100 y cada 5 vale 50. Tres dados iguales valen 100 × su valor (tres 1: 1.000). Una tirada sin ningún dado que puntúe hace perder los puntos del turno.',
    variants: 'Muchas mesas añaden combinaciones (escalera, tres parejas) o exigen un mínimo para abrir.',
  },
  '2-pommes-3-pains': {
    name: '2 Pommes 3 Pains',
    summary: 'Se anuncia en voz alta el total de manzanas y luego de panes visibles en tres montones. La partida termina cuando se agota el mazo.',
    scoringHelp: 'Quien se equivoca se lleva las cartas del centro. Al final, cuenta 1 punto por carta recogida: gana quien tenga menos cartas.',
  },
  '6-qui-prend': {
    name: '¡Toma 6!',
    summary:
      'Todos juegan una carta a la vez; se colocan en cuatro filas. Quien pone la sexta carta de una fila se la lleva. La partida termina cuando alguien supera las 66 cabezas de toro; gana el total más bajo.',
    scoringHelp: 'Cuenta las cabezas de toro de las cartas recogidas durante la ronda: es tu puntuación de la ronda, que se suma.',
  },
  '7-wonders-duel': {
    name: '7 Wonders Duel',
    summary:
      '7 Wonders para dos: se toman cartas de una estructura a lo largo de tres eras. Se puede ganar al instante por supremacía militar o científica; si no, se cuentan los puntos al final.',
    scoringHelp:
      'Suma: edificios civiles (azules), científicos (verdes), comerciales (amarillos), gremios, maravillas, fichas de progreso, 1 punto por cada 3 monedas y los puntos del track militar.',
    variants:
      'Una victoria militar o científica termina la partida en el acto: anótala al terminar la partida. Con la expansión Pantheon: los Grandes Templos sustituyen a los gremios y dan 5, 12 o 21 puntos por 1, 2 o 3 templos; Afrodita vale 9 puntos, Astarté 1 por moneda que quede en su carta. Con la expansión Agora: cada Cámara del Senado que controles vale de 1 a 3 puntos; controlar las seis da la victoria en el acto.',
  },
  '7-wonders': {
    name: '7 Wonders',
    summary: 'Se desarrolla una civilización a lo largo de tres eras eligiendo cartas. Todo se cuenta al final de la partida.',
    scoringHelp:
      'Suma siete categorías: maravilla, tesoro (1 punto por cada 3 monedas), militar (fichas), edificios civiles (azules), comerciales (amarillos), ciencia (verdes: cada símbolo al cuadrado por tipo, más 7 por cada serie de los tres símbolos) y gremios (morados).',
  },
  'aventuriers-du-rail': {
    name: '¡Aventureros al Tren!',
    summary:
      'Se toman vagones para unir ciudades y completar los billetes de destino. La partida termina cuando a un jugador casi no le quedan vagones.',
    scoringHelp:
      'Cada ruta vale según su longitud: 1, 2, 4, 7, 10 o 15 puntos para 1 a 6 vagones. Al final, un billete completado suma su valor y uno fallido lo resta. El recorrido continuo más largo da 10.',
    tieBreak:
      'En caso de empate, gana quien haya completado más billetes y, después, quien tenga el recorrido más largo; si persiste, la victoria se comparte.',
  },
  azul: {
    name: 'Azul',
    summary:
      'Se toman azulejos para decorar el muro. Cada azulejo colocado puntúa según sus vecinos. La partida termina al final de la ronda en la que un jugador completa una fila.',
    scoringHelp:
      'Un azulejo aislado vale 1; si no, cuenta los azulejos unidos en fila y en columna. Los azulejos caídos al suelo cuestan −1, −1, −2, −2, −2, −3, −3, sin que el total baje de 0. Al final: 2 por fila, 7 por columna, 10 por color completo.',
    tieBreak: 'En caso de empate, gana quien haya completado más filas de su muro; si persiste, la victoria se comparte.',
  },
  belote: {
    name: 'Belote',
    summary:
      'Juego de bazas con 32 cartas, a menudo en dos equipos de dos. Quien elige el triunfo debe hacer más puntos que sus rivales. Gana el primer equipo que llega a 1.000 puntos.',
    scoringHelp:
      'Una mano vale 162 puntos (dix de der incluido), más 20 por belote-rebelote. Si quien tomó hace menos que la defensa, queda «dedans»: la defensa se anota los 162 puntos. Capot (todas las bazas): 252 puntos. En caso de empate 81-81 (litige), la defensa se anota sus puntos y los de quien tomó van al equipo que gane la mano siguiente. Los anuncios (tercera 20, cuarta 50, quinta 100, póqueres de 100 a 200) cuentan para superar a la defensa.',
    variants:
      'Muchos juegan a 501 puntos en lugar de 1.000. No todas las mesas juegan con anuncios; los póqueres de sietes y de ochos no cuentan. La federación francesa de belote juega la belote clásica sin anuncios.',
  },
  briscola: {
    name: 'Briscola',
    summary:
      'Juego de bazas italiano, pariente de la brisca, con 40 cartas, un palo de triunfo, la briscola, y sin obligación de asistir. Hay 120 puntos en la baraja: quien hace al menos 61 gana la ronda. Gana la partida quien llega antes a 3 rondas.',
    scoringHelp:
      'Al final de la ronda, cuenta tus bazas: as 11, tres 10, rey 4, caballo 3, sota 2, las demás 0. Anota 1 para quien gana y 0 para los demás; con 60 iguales, nadie puntúa.',
    variants:
      'A 4 o 6 se juega en dos equipos: activa «Juego por equipos» en los ajustes del juego. Para una partida corta, pon el objetivo en 2. Con cartas francesas, la dama sustituye al caballo.',
  },
  burraco: {
    name: 'Burraco',
    summary:
      'Primo italiano de la canasta: por equipos, se bajan cartas del mismo valor y escaleras, y una combinación de al menos siete cartas es un burraco. Quien se queda sin cartas toma un pozzetto, una segunda mano de once cartas. La partida termina cuando un equipo pasa de 2.000 puntos; gana el total más alto.',
    scoringHelp:
      'Suma las cartas bajadas y resta las que quedan en la mano: comodín 30, dos 20, as 15, del 8 al rey 10, del 3 al 7 5. Después, +200 por burraco limpio, +150 por burraco semilimpio, +100 por burraco en el que un comodín o un dos sustituye a una carta, +100 para el equipo que cierra, −100 para el que no ha tomado su pozzetto (0 si no lo ha tomado ninguno). Una ronda puede ser negativa.',
    variants:
      'Un burraco es semilimpio con siete cartas naturales seguidas y un comodín o un dos en un extremo, o con siete cartas del mismo valor y un comodín o un dos. En torneo se juega un número fijo de rondas, sin objetivo de puntos. A 2, se cuenta igual.',
  },
  cabanga: {
    name: 'Cabanga',
    summary:
      'Se vacía la mano jugando en los huecos entre los valores colocados; abrir un hueco permite a los demás pasarte cartas. La partida termina cuando un jugador llega a 18.',
    scoringHelp:
      'Cada carta que queda en la mano cuesta 1 punto (valores 1–3 y 16–18), 2 puntos (4–6 y 13–15) o 3 puntos (7–12). Gana el total más bajo.',
  },
  canasta: {
    name: 'Canasta',
    summary:
      'Juego de combinaciones por equipos, con dos barajas y cuatro comodines: se bajan cartas del mismo valor, y siete juntas forman una canasta. Hace falta al menos una para cerrar la mano. La partida termina cuando un equipo llega a 5.000 puntos; gana el total más alto.',
    scoringHelp:
      'Suma las cartas bajadas y resta las que quedan en la mano: comodín 50, as y dos 20, del 8 al rey 10, las demás 5. Después, +500 por canasta limpia, +300 por canasta con comodín o dos, +100 por cerrar (+200 si se baja toda la mano de una vez) y +100 por tres rojo (800 por los cuatro). Un equipo que no ha bajado nada resta sus treses rojos.',
    variants:
      'A 2 o 3, cada uno juega para sí: desactiva «Juego por equipos» en los ajustes del juego. La primera bajada debe valer al menos 50 puntos, 90 a partir de 1.500 puntos en total y 120 a partir de 3.000. Un equipo con total negativo puede bajar desde 15 puntos. La canasta moderna americana cuenta de otra forma y se juega a 8.500 puntos.',
  },
  carcassonne: {
    name: 'Carcassonne',
    summary:
      'Se colocan losetas para formar caminos, ciudades y monasterios, y se ponen seguidores en ellos. Se puntúa durante la partida y al final, cuando se acaban las losetas.',
    scoringHelp:
      'Camino terminado: 1 punto por loseta. Ciudad terminada: 2 por loseta y 2 por escudo. Monasterio rodeado: 9. Al final, los elementos sin terminar valen 1 por loseta (y por escudo); cada ciudad terminada da 3 a los granjeros que dominan el prado.',
  },
  cartographers: {
    name: 'Cartógrafos',
    summary: 'Se dibuja un mapa a lo largo de cuatro estaciones; en cada estación, dos objetivos dan puntos.',
    scoringHelp:
      'Al final de cada estación, puntúa los dos objetivos de la estación, suma tus monedas y resta 1 por cada casilla vacía junto a un monstruo. Introduce ese total como ronda de la estación.',
  },
  catan: {
    name: 'Catan',
    summary:
      'Se recogen recursos para construir caminos, poblados y ciudades. El primero que llega a 10 puntos de victoria durante su turno gana al instante.',
    scoringHelp:
      'Poblado 1 punto, ciudad 2, gran ruta comercial 2, gran ejército 2, carta de punto de victoria 1. Introduce el total de cada uno en cada ronda, o solo al final.',
  },
  'chateau-combo': {
    name: 'Castle Combo',
    summary: 'Se reclutan personajes para construir un castillo de 3 × 3 cartas cuyos efectos se combinan. Todo se cuenta al final.',
    scoringHelp:
      'Cada carta de tu castillo da los puntos que indica su efecto (según su posición, sus vecinas, los escudos…). Una carta boca abajo no da nada. Súmalas todas, más 1 punto por cada llave restante.',
  },
  chinchon: {
    name: 'Chinchón',
    summary:
      'Se cambian las siete cartas una a una para formar tríos, cuartetos y escaleras, y se cierra cuando quedan pocos puntos en la mano. La partida termina cuando alguien pasa de 100 puntos; gana el total más bajo.',
    scoringHelp:
      'Cada uno se anota el valor de las cartas que no ha ligado; con la baraja de 40 cartas, la sota vale 8, el caballo 9 y el rey 10. Quien cierra con las siete cartas ligadas resta 10 puntos: anota −10. Salvo en ese caso, los demás pueden colocar sus cartas sobrantes en las combinaciones de quien cierra antes de contar.',
    variants:
      'En muchas mesas, un chinchón, siete cartas seguidas del mismo palo, gana la partida al momento, sea cual sea el total. También es habitual que quien pasa de 100 quede eliminado y los demás sigan: quita entonces el objetivo y termina la partida tú mismo.',
  },
  codenames: {
    name: 'Código Secreto',
    summary: 'Dos equipos: el jefe de espías de cada equipo hace adivinar sus palabras con una sola pista cada vez, sin dar con el asesino.',
    scoringHelp: 'El juego no cuenta puntos: tocad el equipo que gana la ronda y jugad las rondas que queráis.',
  },
  coinche: {
    name: 'Coinche',
    summary:
      'Belote con subasta, en dos equipos de dos. Los equipos anuncian un contrato (de 80 a 180, o capot); el equipo que lo gana debe cumplirlo. Gana el primer equipo que llega al total fijado.',
    scoringHelp:
      'Contrato cumplido: el equipo se anota el valor del contrato más los puntos hechos; la defensa se anota sus puntos. Un capot cumplido, anunciado o no, vale por defecto solo 250; las reglas del juego permiten añadir los puntos hechos. Contrato fallido: la defensa se anota 160 más el valor del contrato. Con coinche, los puntos se doblan; con surcoinche, se cuadruplican. Los anuncios (tercera 20, cuarta 50, quinta 100, póqueres de 100 a 200) ayudan a cumplir el contrato, y el equipo también debe superar a la defensa; por defecto, no se doblan.',
    variants:
      'El objetivo varía según la mesa: 1.000, 1.500 o 2.000 puntos. El recuento también: algunas mesas solo anotan el contrato (sin los puntos hechos) o cuentan la coinche de otra forma. Algunas mesas añaden los contratos Sin Triunfo y Todo Triunfo. Para contar como la federación francesa de belote: contrato con coinche a 160, anuncios multiplicados y para el ganador, capot a 250 más la apuesta, puntos redondeados a la decena.',
  },
  'crack-list': {
    name: 'Crack List',
    summary:
      'Tutti frutti con cartas: se juega una carta de letra diciendo una palabra del tema en menos de 20 segundos. El primero en vaciar la mano gana la ronda.',
    scoringHelp: 'El juego no cuenta puntos: introduce 1 punto para el ganador de cada ronda.',
    variants: 'Las fuentes difieren sobre el final: 3 rondas (gana quien gane más) o el primero en ganar 3 rondas.',
  },
  'dame-de-pique': {
    name: 'Corazones',
    summary:
      'Juego de bazas en el que se evitan los corazones y la dama de picas. La partida termina cuando alguien llega a 100 puntos; gana el total más bajo.',
    scoringHelp:
      'Cada corazón recogido vale 1 punto y la dama de picas 13. Si un jugador recoge todos los corazones y la dama («dispara a la luna»), se anota 0 y cada uno de los demás 26 o, según la mesa, se resta 26 de su total.',
    variants:
      'Elige cómo cuenta la luna en las variantes del juego: +26 a cada uno de los demás o −26 para quien la logra. El sentido del pase y cuándo se pueden salir corazones cambian según la mesa sin cambiar el recuento. A 3 o 5 jugadores se quitan algunas cartas bajas para repartir el mazo. Algunas mesas quitan 10 puntos a quien se lleva la jota de diamantes.',
  },
  darts: {
    name: 'Dardos',
    summary:
      'Cada jugador lanza tres dardos por tirada a la diana y resta sus puntos de una puntuación inicial, casi siempre 501. Gana el primero en llegar exactamente a 0.',
    scoringHelp:
      'Un sector vale su número, el doble en el anillo exterior, el triple en el anillo central. El bull vale 25, su centro 50. El último dardo debe caer en un doble o en el centro: una tirada que baja de 0, deja 1 o llega a 0 sin un doble no cuenta.',
    variants:
      'También se juega desde 301 o 701. Algunas mesas piden abrir con un doble, o dejan cerrar con cualquier dardo, o con un doble o un triple («master»).',
  },
  dekal: {
    name: 'Dékal',
    summary: 'Se construye una cuadrícula de 4 × 4 cartas deslizando una carta por turno. Todo se cuenta al final.',
    scoringHelp:
      'Todas las cartas vecinas (lado a lado, no en diagonal) del mismo valor se anulan; suma las cartas restantes. Gana el total más bajo.',
    tieBreak: 'En caso de empate, gana quien tenga menos cartas restantes; si persiste, la victoria se comparte.',
    variants: 'Para una partida más larga, encadena rondas hasta que un jugador llegue a 100.',
  },
  dixit: {
    name: 'Dixit',
    summary:
      'El narrador da una pista sobre una carta ilustrada; los demás proponen una carta que encaje y luego todos votan. La partida termina cuando un jugador llega a 30 puntos.',
    scoringHelp:
      'Si todos o nadie encuentran la carta del narrador: el narrador se anota 0 y los demás 2. Si no: el narrador y quienes la encontraron se anotan 3. Cada uno se anota además 1 por voto recibido en su carta (salvo el narrador).',
  },
  dominion: {
    name: 'Dominion',
    summary:
      'Se construye el mazo comprando cartas a lo largo de la partida. La partida termina cuando se agotan las provincias o tres montones; todo se cuenta al final.',
    scoringHelp:
      'Cuenta las cartas de victoria de tu mazo: finca 1, ducado 3, provincia 6. Cada maldición vale −1. Algunas cartas de Reino también dan puntos (jardines…).',
  },
  doppelkopf: {
    name: 'Doppelkopf',
    summary:
      'Juego de bazas alemán con 48 cartas: los dos jugadores que tienen una dama de tréboles son pareja, y los demás solo lo descubren al jugar. Se juega el número de manos acordado; gana el total más alto.',
    scoringHelp:
      'Los ganadores se anotan el valor de la mano y los perdedores lo mismo en negativo: la suma siempre da 0. Cuenta 1 por la partida, 1 más si gana el equipo sin damas de tréboles, 2 por cada anuncio Re o Contra (Kontra), 1 por cada umbral que no alcanzan los perdedores (90, 60, 30, ninguna baza) y 1 por cada umbral anunciado. Los extras (zorro, Charlie, Doppelkopf) valen 1 cada uno, salvo en un solo. Solo contra tres, el solista gana o pierde el triple.',
    variants:
      'A 5, quien reparte no juega esa mano y se anota 0. En torneo se juegan 24 manos, con un solo obligatorio por jugador. Muchas mesas tienen sus propias reglas: poneos de acuerdo antes de empezar. Las variantes del juego añaden las manos Bock, que cuentan doble.',
  },
  'duck-and-cover': {
    name: 'Duck & Cover',
    summary: 'Se mueven los patos llamados para cubrir una carta o zambullirse al lado. Tres rondas.',
    scoringHelp:
      'Suma las salpicaduras visibles (1 a 5) de tus montones. Si terminas la ronda con un solo montón, ese total pasa a ser negativo. Gana el total más bajo tras 3 rondas.',
    tieBreak: 'En caso de empate, gana quien tenga menos cartas visibles al final de la 3.ª ronda; si persiste, la victoria se comparte.',
    variants: 'Variantes Competición, Presión (negativos dobles en la 3.ª ronda), Cooperativa.',
  },
  'flip-7': {
    name: 'Flip 7',
    summary:
      'Juego de arriesgar o plantarse: se voltean cartas una a una, pero un duplicado hace perderlo todo. La partida termina al final de la ronda en la que alguien llega a 200 puntos.',
    scoringHelp:
      'Suma tus cartas de número, dobla si tienes el ×2 y luego añade los modificadores (+2 a +10). Siete números distintos: +15 puntos. Un duplicado: 0 en la ronda.',
  },
  gwent: {
    name: 'Gwent',
    summary: 'Duelo en tres filas con una mano de diez cartas para toda la partida; se pasa para detener la ronda. Dos rondas ganan la partida.',
    scoringHelp: 'La ronda es para quien tenga la mayor suma de fuerza en sus cartas jugadas: introduce 1 punto para él.',
  },
  harmonies: {
    name: 'Harmonies',
    summary:
      'Se crean paisajes con fichas de colores para acoger animales. La partida termina cuando se agota la reserva o un tablero está casi lleno; todo se cuenta al final.',
    scoringHelp:
      'Suma los puntos de tus paisajes (árboles, montañas, campos, edificios, agua, según la ayuda de juego) y los de tus cartas de animales.',
    variants:
      'Con la expansión Crescendo: cada Santuario completado da 3 puntos por ficha adyacente de uno de sus dos colores; cada cubo de Susurro, 2 puntos solo en su casilla, 5 con un cubo de animal.',
  },
  jungo: {
    name: 'Jungo',
    summary:
      'Nunca se reordena la mano; se supera la combinación jugada con cartas contiguas de la mano. El primero en vaciar la mano gana la ronda.',
    scoringHelp: 'El juego no cuenta puntos: introduce 1 punto para el ganador de cada ronda.',
    variants: 'Sin puntos, el primero en vaciar la mano gana la partida.',
  },
  kingdomino: {
    name: 'Kingdomino',
    summary: 'Se construye un reino de 5 × 5 casillas con dominós. Todo se cuenta al final de la partida.',
    scoringHelp:
      'Para cada territorio (casillas unidas del mismo terreno), multiplica el número de casillas por el número de coronas; un territorio sin corona vale 0. Suma todos tus territorios.',
    variants: 'Reglas avanzadas: +10 si el castillo está en el centro, +5 si el reino está completo.',
  },
  klaverjas: {
    name: 'Klaverjas',
    summary:
      'El primo neerlandés de la belote, con 32 cartas y dos equipos de dos: quien elige el triunfo debe hacer más de la mitad de los puntos. Se juegan 16 manos; gana el total más alto.',
    scoringHelp:
      'Una mano vale 162 puntos, 10 de ellos por la última baza, más los anuncios (roem): escalera de tres 20, de cuatro 50, rey y dama de triunfo 20, cuatro cartas iguales 100 (jotas 200 en muchas mesas) y 100 si el equipo que eligió el triunfo hace todas las bazas. Si no hace más que el otro, se anota 0 y sus rivales se lo llevan todo, anuncios incluidos.',
    variants:
      'Algunas mesas juegan a 1.500 puntos en lugar de 16 manos: fija el objetivo y quita el número de rondas. Cuando un equipo dobla (kraken), quien gana se lleva todos los puntos de la mano, doblados. En las variantes del juego, elige si cuatro jotas valen 100 o 200, si el contra también multiplica los anuncios y si un capot de la defensa da 100.',
  },
  'le-baron': {
    name: 'Le Baron',
    summary:
      'Se colocan cartas en cinco filas; la sexta carta, o la sexta cabeza de un mismo color, obliga a llevarse la fila. Todo se cuenta al final.',
    scoringHelp: '1 punto de penalización por cabeza de toro recogida (las cartas Barón valen 6). Gana el total más bajo.',
    variants: 'Variante: las cabezas cuentan en positivo y gana el total más alto.',
  },
  'les-cinq-rois': {
    name: 'Les Cinq Rois',
    summary: 'Rummy de cinco palos: la mano crece una carta en cada mano repartida (de 3 a 13 cartas) y el comodín cambia. Once manos en total.',
    scoringHelp:
      'Quien lo coloca todo se anota 0. Los demás cuentan sus cartas restantes: del 3 al 10 por su valor, sota 11, dama 12, rey 13, comodín de la mano 20, comodín 50.',
    variants: 'Partida exprés: empieza en una mano más avanzada.',
  },
  'level-8': {
    name: 'Level 8',
    summary: 'Hay que completar ocho combinaciones impuestas, una tras otra. El primero en terminar el nivel 8 gana.',
    scoringHelp: 'Tu puntuación es tu nivel. En cada ronda: +2 para quien vacía la mano, +1 para quienes han bajado su combinación, 0 si no.',
  },
  ligretto: {
    name: 'Ligretto',
    summary:
      'Juego de rapidez: todos colocan a la vez sus cartas en el centro, en escaleras de un color. La ronda termina cuando un jugador vacía su montón Ligretto.',
    scoringHelp: 'Cada carta colocada en el centro da 1 punto; cada carta que queda en tu montón Ligretto cuesta 2.',
  },
  'love-letter': {
    name: 'Love Letter',
    summary:
      'Cada uno tiene una sola carta en la mano: se roba, se juega una y se elimina a los rivales. El último en pie, o quien tenga la carta más alta, gana la ronda.',
    scoringHelp:
      'El ganador de la ronda recibe una ficha de favor (introduce 1 punto). En la edición de 2019, la Espía da una ficha más al único jugador que la jugó o descartó.',
    variants: 'Fichas necesarias según el número de jugadores: 6 a 2, 5 a 3, 4 a 4, 3 a 5 o 6.',
  },
  'maudit-mot-dit': {
    name: 'Maudit Mot Dit',
    summary: 'Se hace adivinar una palabra con un número exacto de pistas de una sola palabra. Cada uno hace adivinar dos veces.',
    scoringHelp:
      'Acertada justo con el número de pistas anunciado: quien adivina y quien hace adivinar se anotan cada uno ese número. Acertada antes: solo se anota quien adivina. Al final, Mal fario −1 y Maldición −4.',
  },
  rami: {
    name: 'Remigio',
    summary:
      'Juego de combinaciones con dos barajas: se bajan tríos, cuartetos y escaleras para ser el primero en quedarse sin cartas, lo que termina la ronda. La partida termina cuando alguien llega a 1.000 puntos; gana el total más bajo.',
    scoringHelp:
      'Quien se queda sin cartas se anota 0. Los demás cuentan las que les quedan: del 2 al 10 su valor, las figuras 10, el as 11, el comodín 20.',
    variants:
      'Según la mesa, quien aún no ha bajado nada se anota 100, bajar toda la mano de una vez dobla los puntos de los demás, y el comodín vale 25 o 50. El objetivo también varía: cámbialo antes de la partida o fija un número de rondas.',
  },
  scopa: {
    name: 'Scopa',
    summary:
      'Juego de cartas italiano, pariente de la escoba: con una carta de la mano se recoge de la mesa una del mismo valor, o varias que sumen lo mismo. Vaciar la mesa de una vez es una scopa. La partida termina cuando alguien llega a 11 puntos; gana el total más alto.',
    scoringHelp:
      'En cada ronda: 1 punto por scopa, 1 por tener más cartas, 1 por tener más oros (o diamantes), 1 por el 7 de oros y 1 por la mejor primiera. En caso de empate, nadie se anota el punto. Primiera: suma tu mejor carta de cada palo (7: 21, 6: 18, as: 16, 5: 15, 4: 14, 3: 13, 2: 12, figura: 10). Para optar a la primiera hace falta una carta de cada palo. Llevarse las últimas cartas de la ronda no es una scopa.',
    variants:
      'A 4 o 6 se juega en dos equipos: activa «Juego por equipos» en los ajustes del juego. Algunas mesas juegan a 16 o 21 puntos. Si hay empate al final, se juega una ronda más.',
  },
  skat: {
    name: 'Skat',
    summary:
      'El gran juego de bazas alemán, con 32 cartas: tras la subasta, un jugador solo anuncia su contrato contra los otros dos. Se juega el número de manos acordado; gana el total más alto.',
    scoringHelp:
      'Solo puntúa el declarante. Valor del contrato: diamantes 9, corazones 10, picas 11, tréboles 12 o grand 24, multiplicado por el número de matadores (triunfos más altos seguidos, en mano o ausentes) más 1, y otro 1 por cada uno: mano, Schneider (30 puntos o menos para quien pierde), capot (Schwarz) y sus anuncios. Null (no hacer ninguna baza): 23, mano 35, abierto 46, abierto mano 59. Contrato perdido: se resta el doble.',
    variants:
      'A 4, quien reparte no juega esa mano y se anota 0. En torneo se juegan 48 manos a 4 y 36 a 3. No hay objetivo: fija el número de rondas antes de la partida o para cuando quieras. Las variantes del juego añaden el contra y los puntos de torneo. Un Ramsch se anota a mano.',
  },
  sueca: {
    name: 'Sueca',
    summary:
      'El juego de cartas más jugado en Portugal, con 40 cartas y dos equipos de dos: hay que llevarse más de 60 de los 120 puntos de la baraja. Gana el primer equipo que llega a 4 juegos.',
    scoringHelp:
      'Cuenta tus bazas: as 11, siete 10, rey 4, jota 3, dama 2, las demás 0. El equipo que pasa de 60 se anota 1 juego, 2 a partir de 91 puntos y 4 si hace todas las bazas. Con 60 iguales, nadie puntúa y la ronda siguiente vale 1 juego más.',
  },
  triominos: {
    name: 'Triominos',
    summary:
      'Dominó en triángulo: se colocan las fichas de modo que coincidan los números de los lados comunes. A 2 jugadores cada uno toma 9 fichas; a 3 o 4, 7 fichas. Se suelen jugar varias rondas, hasta 400 puntos.',
    scoringHelp:
      'Cada ficha colocada da la suma de sus tres números; puente +40, hexágono +50, doble hexágono +60, triple hexágono +70. Cada ficha robada cuesta 5 puntos, y 10 más si tras 3 robos sigues sin poder jugar; con el pozo vacío, se pasa sin penalización. Quien vacía su atril se anota 25 puntos más los números que quedan en los atriles de los demás; si la partida se bloquea, cada uno resta los números de sus fichas. Anota el total de cada uno al final de la ronda.',
    variants:
      'La primera ficha y algunos bonus cambian según la edición (Classic, Deluxe, familiar). Sin puntuación objetivo, una sola ronda decide quién gana.',
  },
  'uno-flip': {
    name: 'Uno Flip',
    summary:
      'Uno de dos caras: la carta Flip da la vuelta a todas las cartas, de la cara clara a la cara oscura, mucho más dura. Gana el primero en llegar a 500 puntos.',
    scoringHelp:
      'El ganador de la ronda se anota las cartas que les quedan a los demás, contadas en la cara en la que terminó la ronda. Cara clara: números por su valor, +1 10, Cambio de sentido, Salta y Flip 20, comodín 40, comodín +2 50. Cara oscura: +5, Cambio de sentido y Flip 20, Salta a todos 30, comodín 40, comodín roba color 60.',
    variants:
      'Variante de la regla: cada uno cuenta las cartas que le quedan en la mano y, cuando alguien llega a 500 puntos, gana el total más bajo (elige «Gana la puntuación más baja»).',
  },
  'uno-no-mercy': {
    name: 'Uno No Mercy',
    summary:
      'Uno sin piedad: cartas +6 y +10, penalizaciones que se acumulan, el 7 para cambiar la mano y el 0 para rotar las manos. Quien tiene 25 cartas en la mano queda eliminado.',
    scoringHelp:
      'La regla no cuenta puntos: gana la ronda quien se queda sin cartas primero, o el último que sigue en juego. Anota 1 punto por ronda ganada.',
    variants:
      'Algunas mesas cuentan las cartas de los perdedores, como en el Uno. Una partida más suave quita la eliminación a 25 cartas. Según la edición, se juega de 2 a 6 o de 2 a 8.',
  },
  kems: {
    name: 'Kems',
    summary:
      'Juego de cartas por equipos: cada uno intenta reunir cuatro cartas del mismo valor y se lo hace saber a su compañero con una seña secreta acordada de antemano. El compañero grita «Kems»; los rivales que han visto la seña gritan «Contra-Kems».',
    scoringHelp:
      'Un Kems o un Contra-Kems acertado da 1 punto al equipo que lo canta, un doble Kems (los dos compañeros tienen un póquer) 2 puntos. Un canto equivocado da 1 punto a los rivales.',
    variants:
      'No hay objetivo oficial: 5 puntos van bien para una primera partida. A 6 u 8 se juega en 3 o 4 equipos. Variante KEMPS: el equipo que pierde una ronda recibe una letra y el primero en escribir KEMPS pierde (elige «Gana la puntuación más baja» con el objetivo 5). Algunas mesas dan 2 puntos por un Kems y 4 por un doble Kems.',
  },
  manille: {
    name: 'Manille',
    summary:
      'Juego de bazas con 32 cartas en dos equipos de dos, en el que el diez, la manille, es la carta más alta. Cada mano vale 68 puntos; solo puntúa el equipo que hace más de 34.',
    scoringHelp:
      'Diez 5, as 4, rey 3, dama 2, sota 1, más 1 punto por baza: 68 por mano. El equipo ganador se anota sus puntos por encima de 34 (42 a 26: 8 puntos), doblados sin triunfo. Con 34-34 la mano no cuenta.',
    variants:
      'No hay objetivo oficial: fijad uno antes de la partida en los ajustes del juego. La manille se juega muda, hablada o coinchée; los contratos de la coinchée no los gestiona la calculadora. El contra y el recontra se activan en las variantes del juego.',
  },
  'mille-bornes': {
    name: 'Mille Bornes',
    summary:
      'Carrera de coches con cartas: se ponen kilómetros para llegar exactamente a 1000, se frena a los rivales (stop, pinchazo…) y uno se protege con las cartas de protección. La partida se juega en varias manos, hasta 5.000 puntos.',
    scoringHelp:
      'En cada mano: 1 punto por kilómetro, 100 por carta de protección (+300 por las cuatro) y 300 por coup fourré. El bando que llega a 1000 km suma 400 más, +300 por acción retrasada (mazo agotado), +300 por viaje seguro (sin carta de 200 km) y +500 por shutout (los rivales no tienen ningún km).',
    variants: 'A 4 se suele jugar en dos equipos de dos, y a 6 en tres equipos: activa «Juego por equipos» en los ajustes del juego.',
  },
  'mille-sabords': {
    name: 'Mille Sabords',
    summary:
      'Juego de dados de piratas: se relanza mientras uno se atreva, pero tres calaveras hacen perderlo todo. Cuando un jugador llega a 6.000 puntos, los demás juegan un último turno.',
    scoringHelp:
      'Combinaciones de caras iguales: 3 = 100, 4 = 200, 5 = 500, 6 = 1.000, 7 = 2.000, 8 = 4.000. Cada diamante y cada moneda vale 100 más. Cofre lleno (todos los dados puntúan): +500. La carta robada modifica el turno (pirata ×2, isla de las calaveras…).',
  },
  mito: {
    name: 'El Abejorro Tramposo',
    summary: 'Juego de descarte en el que se permite hacer trampas, bajo la mirada del Guardián. Se juegan tantas rondas como jugadores.',
    scoringHelp:
      'Cuando un jugador vacía la mano, los demás cuentan sus cartas: 1 punto por carta gris, 5 por carta de acción, 10 por Mito. Gana el total más bajo.',
  },
  moustache: {
    name: 'Moustache',
    summary: 'Juego de bazas con equipos sorteados en cada ronda; en cada ronda se añade una regla. Cuatro rondas y un ganador individual.',
    scoringHelp:
      'El equipo con más estrellas gana la ronda y cada uno de sus miembros roba una ficha Copa: introduce el valor de la ficha. Gana la suma más alta tras 4 rondas.',
  },
  'mouton-mouton': {
    name: 'Mouton-Mouton',
    summary: 'Los compañeros completan una misma frase a la vez y deben decir la misma palabra.',
    scoringHelp:
      'Cada acierto hace ganar una carta; se pueden asegurar las cartas o seguir, y un fallo hace perder las que no están aseguradas. Introduce las cartas ganadas por equipo.',
    variants: 'Versión exprés: gana el primer equipo que llega a 7 cartas.',
  },
  odin: {
    name: 'Odin',
    summary:
      'Juego de descarte: se juega un valor más alto que el de la mesa y luego se recoge una de las cartas jugadas. La partida termina al final de la ronda en la que un jugador llega a 15.',
    scoringHelp: 'Quien vacía la mano se anota 0; los demás se anotan 1 punto por carta restante. Gana el total más bajo.',
    variants: 'El objetivo puede ser 10, 20 o más, o una sola ronda.',
  },
  papayoo: {
    name: 'Papayoo',
    summary:
      'Juego de bazas en el que se evita recoger puntos. Un palo especial, los Payoo, cuenta puntos, y un 7 sorteado vale muchísimo. Gana el total más bajo. El número de rondas se decide antes de empezar.',
    scoringHelp:
      'Cada Payoo recogido vale su valor (1 a 20). El 7 del palo sorteado para la ronda (el Papayoo) vale 40 puntos. Una ronda reparte 250 puntos en total. Si una ronda no suma 250, hay un error de recuento.',
    variants:
      'Una partida de 4 rondas dura unos 30 minutos: fija el número de rondas al empezar la partida. A 7 u 8 jugadores se quitan las cuatro cartas «1» antes de repartir.',
  },
  'pili-pili': {
    name: 'Pili Pili',
    summary:
      'Juego de bazas: cada uno anuncia cuántas bazas hará y luego se juegan las cartas del 1 al 55. La partida termina cuando un jugador llega a 7 Pilis.',
    scoringHelp: 'Cada baza de diferencia con el anuncio cuesta 1 Pili. Gana quien tenga menos Pilis.',
  },
  presages: {
    name: 'Présages',
    summary:
      'Juego de bazas por equipos con cartas de poder. La ronda es para el equipo en el que un miembro termina un turno con una sola carta; dos rondas ganan la partida.',
    scoringHelp: 'El juego no cuenta puntos: introduce 1 punto para el ganador de cada ronda.',
  },
  punto: {
    name: 'Punto',
    summary:
      'Se colocan cartas junto a otra o sobre una carta más baja para alinear las propias. La primera línea completa gana la ronda; dos rondas ganan la partida.',
    scoringHelp: 'El juego no cuenta puntos: introduce 1 punto para el ganador de cada ronda.',
  },
  babyfoot: {
    name: 'Futbolín',
    summary:
      'Dos lados, solos o en pareja, mueven sus barras de jugadores para meter la bola en la portería contraria. Los partidos se encadenan; la clasificación cuenta los partidos ganados.',
    scoringHelp:
      'Cada gol vale 1. Gana el partido el primer lado que llega a los goles elegidos: 5 en las competiciones internacionales, donde a menudo hay que ganar tres mangas, a menudo 10 u 11 en los bares. En los bares a veces se juega con reglas de la casa, que se eligen en las reglas de la partida: el demi (gol marcado desde la barra de medios) puede quedar en suspenso hasta el siguiente gol o penalizarse, y la gamelle (balón que entra en la portería y vuelve a salir) quita un punto al equipo que la sufre.',
  },
  'ping-pong': {
    name: 'Ping-pong',
    summary: 'Dos jugadores se devuelven la pelota por encima de la red. Los partidos se encadenan; la clasificación cuenta los partidos ganados.',
    scoringHelp:
      'Un set se gana a 11 puntos con 2 de diferencia. El saque cambia cada 2 puntos, y en cada punto desde 10–10. El partido se juega a 3, 5 o 7 sets.',
  },
  petanque: {
    name: 'Petanca',
    summary:
      'Dos equipos lanzan sus bolas lo más cerca posible del boliche: uno contra uno, en parejas o en tríos. Gana el primer equipo que llega a 13 puntos.',
    scoringHelp:
      'En cada mano solo puntúa un equipo: 1 punto por bola más cerca del boliche que la mejor bola contraria, 6 como máximo, 3 en individual. Si el boliche sale del juego y solo un equipo tiene bolas, se anota 1 punto por bola sin jugar; si no, la mano es nula.',
    variants: 'Algunos concursos se juegan a 11 puntos; el objetivo se ajusta en el editor del juego.',
  },
  molkky: {
    name: 'Mölkky',
    summary: 'Por turnos, se lanza un palo de madera contra doce bolos numerados. Gana el primero que llega exactamente a 50 puntos.',
    scoringHelp:
      'Un solo bolo caído vale su número; varios valen cuántos han caído. Pasarse de 50 hace volver a 25. Tres tiros fallidos seguidos eliminan al jugador, que vuelve a 0. Si solo queda un jugador, gana con 50 puntos.',
    variants: 'Algunas mesas mantienen en juego al jugador con tres fallos: solo vuelve a 0. Se elige en el editor del juego.',
  },
  palet: {
    name: 'Palet bretón',
    summary:
      'Se lanzan discos de hierro sobre una tabla, lo más cerca posible del maestro, el disco pequeño lanzado primero. Gana el primer equipo que llega a 12 puntos.',
    scoringHelp:
      'En cada mano solo puntúa un equipo: 1 punto por disco más cerca del maestro que el mejor disco contrario. Un disco sobre el maestro gana a todos los demás. A igual distancia, nadie puntúa.',
    variants: 'En competición, las finales se juegan a 15 puntos; el objetivo se ajusta en el editor del juego.',
  },
  qwirkle: {
    name: 'Qwirkle',
    summary: 'Se colocan fichas en líneas de un mismo color o una misma forma. La partida termina cuando un jugador coloca su última ficha.',
    scoringHelp:
      'Cada línea formada o ampliada da 1 punto por ficha. Una línea completa de seis fichas (un Qwirkle) vale 12. El primero en vaciar la mano se anota 6 puntos más.',
  },
  qwixx: {
    name: 'Qwixx',
    summary:
      'Juego de dados con hojas: se tachan números en cuatro filas de colores, siempre de izquierda a derecha. La partida termina tras cuatro penalizaciones de un jugador o dos filas cerradas.',
    scoringHelp:
      'En cada fila, el número de cruces da los puntos: 1, 3, 6, 10, 15, 21, 28… (1 cruz = 1, 2 = 3, 3 = 6, etc.). Suma las cuatro filas y resta 5 por penalización.',
  },
  rummikub: {
    name: 'Rummikub',
    summary:
      'Se colocan escaleras y grupos de fichas numeradas, reorganizando lo que ya está en la mesa. El primero en colocarlo todo gana la ronda.',
    scoringHelp:
      'Los perdedores se anotan en negativo la suma de sus fichas restantes (comodín: 30). El ganador se anota la suma de esas penalizaciones en positivo.',
  },
  scrabble: {
    name: 'Scrabble',
    summary:
      'Se forman palabras en el tablero con las fichas propias. Cada palabra puntúa según sus letras y las casillas especiales. La partida termina cuando la bolsa está vacía y alguien ha colocado todas sus fichas, o cuando nadie puede jugar. Gana el total más alto.',
    scoringHelp:
      'Suma el valor de las letras; las casillas de letra y de palabra cuentan doble o triple, solo en el turno en que se coloca encima. Cuenta cada palabra formada o alargada, y el comodín vale 0 pero aprovecha las casillas de palabra. Colocar las siete fichas de una vez: +50. Al final, cada uno resta sus letras restantes; quien terminó suma las de los demás, salvo si la partida acaba bloqueada.',
    variants:
      'En el Scrabble Duplicado, todos juegan las mismas letras y buscan la mejor jugada. Las reglas de torneo usan la lista oficial de palabras y penalizan las impugnaciones injustificadas.',
  },
  'skull-king': {
    name: 'Skull King',
    summary:
      'Juego de bazas en 10 rondas: en la ronda N, cada uno recibe N cartas y anuncia cuántas bazas hará. Hay que acertar. Gana el total más alto.',
    scoringHelp:
      'Apuesta acertada: 20 puntos por baza anunciada, más las bonificaciones (capturas y cartas especiales). Apuesta fallida: −10 por baza de diferencia. Apuesta cero: 10 × número de la ronda si se acierta; si no, el mismo valor en negativo.',
  },
  skyjo: {
    name: 'Skyjo',
    summary:
      'Cada uno intenta tener la cuadrícula de cartas más baja. Una ronda termina cuando un jugador ha volteado todas sus cartas; la partida, cuando alguien llega a 100 puntos. Gana el total más bajo.',
    scoringHelp:
      'Al final de la ronda, suma las cartas de tu cuadrícula (de −2 a 12). Tres cartas iguales en una columna se descartan y no cuentan. Si quien terminó la ronda no es la única persona con la puntuación más baja, empates incluidos,, su puntuación de la ronda se dobla si es positiva.',
  },
  'smile-life': {
    name: 'Smile Life',
    summary: 'Se construye una vida con cartas (estudios, trabajo, amores, hijos…) mientras los demás te ponen trampas. Todo se cuenta al final.',
    scoringHelp: 'Suma las sonrisas indicadas en las cartas colocadas delante de ti.',
  },
  'speed-bac': {
    name: 'Speed Bac',
    summary:
      'Tutti frutti oral y simultáneo: te deshaces de tus cartas de letra diciendo una palabra sobre los temas revelados. La partida termina cuando un jugador llega a 40.',
    scoringHelp: 'Cada rayo en las cartas que quedan en la mano vale 1 punto de penalización. Gana el total más bajo.',
    variants: 'Versión exprés: 3 cartas por jugador y objetivo 20.',
  },
  splendor: {
    name: 'Splendor',
    summary:
      'Se reúnen gemas para comprar cartas de desarrollo y atraer nobles. Cuando un jugador llega a 15 puntos de prestigio, se termina la ronda.',
    scoringHelp: 'Suma los puntos de prestigio de tus cartas y de tus nobles (3 cada uno).',
    tieBreak: 'En caso de empate, gana quien haya comprado menos cartas de desarrollo.',
  },
  tarot: {
    name: 'Tarot francés',
    summary:
      'Juego de bazas con 78 cartas. En cada mano, un jugador toma, anuncia un contrato y juega contra los demás; debe hacer un número de puntos que depende de sus bouts. La partida se juega en un número de manos acordado.',
    scoringHelp:
      'Puntos necesarios según los bouts: 56 (ninguno), 51 (1), 41 (2), 36 (3). Puntuación del contrato = (25 + diferencia) × multiplicador: petite ×1, garde ×2, garde sans ×4, garde contre ×6. Añade el petit au bout (10 × multiplicador) y las poignées (20, 30 o 40). Cada defensor paga esa puntuación a quien tomó, o la recibe si el contrato falla: la suma de las puntuaciones de una mano siempre es 0. Chelem: +400 anunciado y logrado, +200 sin anunciar, −200 anunciado y fallado; si la defensa hace todas las bazas, cada defensor recibe 200 más. Medio punto va siempre al bando ganador.',
    variants:
      'A 5 jugadores, quien toma llama a un rey y juega con su compañero secreto, que recibe un tercio de su parte (quien toma, dos tercios). Si el rey llamado está en el perro, el tomador juega solo.',
  },
  'time-s-up': {
    name: 'Time’s Up!',
    summary:
      'Juego por equipos: se hacen adivinar personajes en tres rondas, con las mismas cartas. Primero describir libremente, luego una sola palabra y luego mímica.',
    scoringHelp: 'En cada ronda, cada equipo se anota 1 punto por carta adivinada.',
  },
  'train-mexicain': {
    name: 'Tren mexicano',
    summary:
      'Dominó: cada uno alarga su tren o el tren mexicano común. Una ronda termina cuando un jugador ha colocado todas sus fichas; con un juego doble 12, se juegan 13 rondas.',
    scoringHelp:
      'Al final de la ronda, cada uno cuenta los puntos de sus fichas restantes. Gana el total más bajo al final de las 13 rondas. La ronda termina también cuando nadie puede jugar.',
    variants: 'Muchos cuentan el doble blanco como 50 puntos en lugar de 0.',
  },
  uno: {
    name: 'Uno',
    summary:
      'Cada uno intenta deshacerse de sus cartas siguiendo el color o el número. El primero que se queda sin cartas gana la ronda. Gana el primero en llegar a 500 puntos.',
    scoringHelp:
      'El ganador de la ronda se anota el valor de las cartas que les quedan a los demás: números por su valor, +2, cambio de sentido y salto 20 puntos, comodín y +4 50 puntos. Los demás se anotan 0. Las cartas bonus de algunas ediciones valen 40 puntos. Si la última carta es un +2 o un +4, el siguiente jugador roba antes de contar.',
    variants:
      'Variante muy jugada: cada uno cuenta las cartas que le quedan en la mano, y el primero en llegar a 500 puntos pierde (configura «Gana la puntuación más baja» con objetivo 500). Muchas familias juegan también sin puntos.',
  },
  'welcome-to': {
    name: 'Welcome Hacia el Perfecto Hogar',
    summary: 'Juego de números con hojas: se numeran las casas de tres calles eligiendo entre combinaciones comunes. Todo se cuenta al final.',
    scoringHelp:
      'La parte inferior de la hoja resume las categorías: planes urbanísticos, parques, piscinas, agencias de trabajo temporal, urbanizaciones. Súmalas y resta las casas «bis» y los permisos denegados.',
  },
  wingspan: {
    name: 'Wingspan',
    summary: 'Se atraen aves a las reservas naturales y se combinan sus poderes a lo largo de cuatro rondas. Todo se cuenta al final.',
    scoringHelp:
      'Suma: puntos de las aves, cartas de bonificación, objetivos de final de ronda, 1 por huevo, 1 por comida almacenada en las cartas, 1 por carta metida bajo un ave.',
  },
  yams: {
    name: 'Yahtzee',
    summary:
      'Se lanzan cinco dados hasta tres veces para lograr combinaciones y luego se anota el resultado en una casilla de la hoja. Tras 13 turnos, gana el total más alto.',
    scoringHelp:
      'Sección superior: de unos a seises, se cuentan los dados del valor elegido; 63 puntos o más dan un bonus de 35. Sección inferior: trío y póker (suma de los cinco dados), full 25, escalera pequeña 30, escalera grande 40, Yahtzee 50, chance (suma de los dados). Cada turno se rellena una casilla a elección, con cero si falta la combinación; cada casilla se usa una sola vez. Cada Yahtzee adicional da 100, si la casilla Yahtzee ya vale 50.',
    variants:
      'Los valores de la sección inferior, el bonus de la superior y el bonus por un Yahtzee adicional varían según las familias; algunas hojas añaden casillas (mínimo, máximo…).',
  },
  cascadia: {
    name: 'Cascadia',
    summary:
      'Se compone un paisaje con losetas y se instalan animales en él según patrones. Cada jugador juega veinte turnos y después se cuenta todo.',
    scoringHelp:
      'Sumad: la puntuación de cada animal (oso, uapití, salmón, halcón, zorro) según su carta, la mayor zona de cada hábitat con las bonificaciones de mayoría y 1 por ficha de naturaleza sobrante.',
  },
  everdell: {
    name: 'Everdell',
    summary:
      'Se construye una ciudad de animalitos del bosque colocando trabajadores y jugando cartas, estación tras estación. Todo se cuenta al final.',
    scoringHelp:
      'Sumad: el valor de las cartas de vuestra ciudad, vuestras fichas de puntos, las bonificaciones de las cartas de prosperidad, el viaje y los eventos logrados.',
  },
  'terraforming-mars': {
    name: 'Terraforming Mars',
    summary:
      'Cada jugador dirige una corporación que hace habitable Marte subiendo la temperatura, el oxígeno y los océanos. Cuando los tres llegan al máximo, se cuenta.',
    scoringHelp:
      'Sumad: vuestro nivel de terraformación, las recompensas y los hitos, 1 por zona verde, 1 por zona verde junto a cada ciudad vuestra y los puntos de vuestras cartas (algunas restan).',
  },
};

/** Every catalogue game's name and guide in Spanish. */
export default es;
