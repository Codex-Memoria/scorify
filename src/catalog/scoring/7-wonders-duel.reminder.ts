import { PER_THREE_COINS, PRINTED_ON_CARDS } from './sharedPhrases';
import type { ReminderEntry, ReminderFact } from './types';

/** What the base game's tokens score. */
const PROGRESS_TOKEN_FACTS: readonly ReminderFact[] = [
  {
    when: {
      fr: 'Agriculture',
      en: 'Agriculture',
      de: 'Landwirtschaft',
      es: 'Agricultura',
      it: 'Agricoltura',
      nl: 'Landbouw',
      pl: 'Rolnictwo',
      pt: 'Agricultura',
    },
    points: 4,
  },
  {
    when: {
      fr: 'Philosophie',
      en: 'Philosophy',
      de: 'Philosophie',
      es: 'Filosofía',
      it: 'Filosofia',
      nl: 'Filosofie',
      pl: 'Filozofia',
      pt: 'Filosofia',
    },
    points: 7,
  },
  {
    when: {
      fr: 'Mathématiques, par jeton Progrès possédé',
      en: 'Mathematics, per Progress token owned',
      de: 'Mathematik, pro eigenem Fortschrittsmarker',
      es: 'Matemáticas, por ficha de progreso propia',
      it: 'Matematica, per ogni gettone progresso posseduto',
      nl: 'Wiskunde, per eigen voortgangsfiche',
      pl: 'Matematyka, za każdy posiadany żeton postępu',
      pt: 'Matemática, por ficha de progresso possuída',
    },
    points: 3,
  },
];

/** The points of a 7 Wonders Duel that no supremacy ended. */
export const SEVEN_WONDERS_DUEL_REMINDER: readonly ReminderEntry[] = [
  { lines: ['civic', 'science', 'commercial'], note: PRINTED_ON_CARDS },
  {
    lines: ['guilds'],
    facts: [
      {
        when: {
          fr: 'Par merveille',
          en: 'Per wonder',
          de: 'Pro Weltwunder',
          es: 'Por maravilla',
          it: 'Per meraviglia',
          nl: 'Per wonder',
          pl: 'Za cud',
          pt: 'Por maravilha',
        },
        points: 2,
      },
      { when: PER_THREE_COINS, points: 1 },
      {
        when: {
          fr: 'Par carte de la couleur indiquée',
          en: 'Per card of the colour shown',
          de: 'Pro Karte der gezeigten Farbe',
          es: 'Por carta del color indicado',
          it: 'Per carta del colore indicato',
          nl: 'Per kaart van de aangegeven kleur',
          pl: 'Za kartę wskazanego koloru',
          pt: 'Por carta da cor indicada',
        },
        points: 1,
      },
    ],
    note: {
      fr: 'Chaque guilde compte un seul de ces éléments, dans la ville qui en a le plus.',
      en: 'Each guild counts only one of these, in the city that has the most.',
      de: 'Jede Gilde zählt nur eines davon, in der Stadt mit den meisten.',
      es: 'Cada gremio cuenta solo uno de estos elementos, en la ciudad que más tiene.',
      it: 'Ogni gilda conta uno solo di questi elementi, nella città che ne ha di più.',
      nl: 'Elke gilde telt er maar één van, in de stad die er het meeste heeft.',
      pl: 'Każda gildia liczy tylko jedno z nich, w mieście, które ma ich najwięcej.',
      pt: 'Cada guilda conta só um destes elementos, na cidade que tem mais.',
    },
  },
  {
    lines: ['wonders'],
    note: {
      fr: 'Points inscrits sur les merveilles construites.',
      en: 'Points printed on the wonders built.',
      de: 'Aufgedruckte Punkte der gebauten Weltwunder.',
      es: 'Puntos impresos en las maravillas construidas.',
      it: 'Punti stampati sulle meraviglie costruite.',
      nl: 'Punten die op de gebouwde wonderen staan.',
      pl: 'Punkty nadrukowane na zbudowanych cudach.',
      pt: 'Pontos impressos nas maravilhas construídas.',
    },
  },
  { lines: ['progressTokens'], facts: PROGRESS_TOKEN_FACTS },
  { lines: ['coins'], isRate: true, facts: [{ when: PER_THREE_COINS, points: 1 }] },
  {
    lines: ['military'],
    scale: {
      unit: {
        fr: 'Zone du pion Conflit',
        en: 'Conflict pawn’s zone',
        de: 'Zone des Konfliktsteins',
        es: 'Zona del peón de conflicto',
        it: 'Zona della pedina conflitto',
        nl: 'Zone van de conflictpion',
        pl: 'Strefa pionka konfliktu',
        pt: 'Zona do peão de conflito',
      },
      points: [2, 5, 10],
    },
    note: {
      fr: 'Du centre vers la capitale adverse. Rien si le pion est au centre.',
      en: 'From the centre towards the opposing capital. Nothing if the pawn is in the centre.',
      de: 'Von der Mitte zur gegnerischen Hauptstadt. Nichts, wenn der Stein in der Mitte steht.',
      es: 'Del centro hacia la capital rival. Nada si el peón está en el centro.',
      it: 'Dal centro verso la capitale avversaria. Niente se la pedina è al centro.',
      nl: 'Van het midden naar de vijandelijke hoofdstad. Niets als de pion in het midden staat.',
      pl: 'Od środka w stronę stolicy przeciwnika. Nic, jeśli pionek stoi pośrodku.',
      pt: 'Do centro para a capital adversária. Nada se o peão estiver no centro.',
    },
  },
];

/** What the Pantheon expansion scores: of its fifteen gods, only two are worth points. */
export const PANTHEON_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['grandTemples'],
    scale: {
      unit: {
        fr: 'Temples construits',
        en: 'Temples built',
        de: 'Gebaute Tempel',
        es: 'Templos construidos',
        it: 'Templi costruiti',
        nl: 'Gebouwde tempels',
        pl: 'Zbudowane świątynie',
        pt: 'Templos construídos',
      },
      points: [5, 12, 21],
    },
    note: {
      fr: 'En tout, et non par temple.',
      en: 'In all, not per temple.',
      de: 'Insgesamt, nicht pro Tempel.',
      es: 'En total, no por templo.',
      it: 'In tutto, non per tempio.',
      nl: 'In totaal, niet per tempel.',
      pl: 'Łącznie, a nie za świątynię.',
      pt: 'No total, e não por templo.',
    },
  },
  {
    lines: ['divinities'],
    facts: [
      {
        when: {
          fr: 'Aphrodite',
          en: 'Aphrodite',
          de: 'Aphrodite',
          es: 'Afrodita',
          it: 'Afrodite',
          nl: 'Aphrodite',
          pl: 'Afrodyta',
          pt: 'Afrodite',
        },
        points: 9,
      },
      {
        when: {
          fr: 'Astarté, par pièce restée sur sa carte',
          en: 'Astarte, per coin left on her card',
          de: 'Astarte, pro Münze auf ihrer Karte',
          es: 'Astarté, por moneda que quede en su carta',
          it: 'Astarte, per moneta rimasta sulla sua carta',
          nl: 'Astarte, per munt op haar kaart',
          pl: 'Astarte, za monetę pozostałą na jej karcie',
          pt: 'Astarte, por moeda que reste na sua carta',
        },
        points: 1,
      },
    ],
    note: {
      fr: 'Les pièces d’Astarté ne comptent pas dans le trésor. Les autres dieux ne donnent pas de points.',
      en: 'Astarte’s coins do not count in the treasury. The other gods score nothing.',
      de: 'Astartes Münzen zählen nicht zum Vermögen. Die anderen Götter bringen keine Punkte.',
      es: 'Las monedas de Astarté no cuentan en la tesorería. Los demás dioses no dan puntos.',
      it: 'Le monete di Astarte non contano nel tesoro. Gli altri dèi non danno punti.',
      nl: 'De munten van Astarte tellen niet mee in de schatkist. De andere goden leveren geen punten op.',
      pl: 'Monety Astarte nie liczą się do skarbca. Pozostali bogowie nie dają punktów.',
      pt: 'As moedas de Astarte não contam no tesouro. Os outros deuses não dão pontos.',
    },
  },
  {
    lines: ['progressTokens'],
    facts: [
      ...PROGRESS_TOKEN_FACTS,
      {
        when: {
          fr: 'Mysticisme, par jeton Mythologie ou Offrande possédé',
          en: 'Mysticism, per Mythology or Offering token owned',
          de: 'Mystik, pro eigenem Mythologie- oder Opfermarker',
          es: 'Misticismo, por ficha de Mitología u Ofrenda propia',
          it: 'Misticismo, per ogni gettone mitologia o offerta posseduto',
          nl: 'Mystiek, per eigen mythologie- of offerfiche',
          pl: 'Mistycyzm, za każdy posiadany żeton mitologii lub ofiary',
          pt: 'Misticismo, por ficha de mitologia ou oferenda possuída',
        },
        points: 2,
      },
    ],
  },
];

/** What the Agora expansion scores: its senators, conspiracies and decrees are worth no points of their own. */
export const AGORA_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['senate'],
    note: {
      fr: 'Chaque Chambre contrôlée rapporte 1, 2 ou 3 points, inscrits sur le plateau Sénat. Égalité de cubes Influence : rien pour personne.',
      en: 'Each Chamber controlled scores 1, 2 or 3 points, printed on the Senate board. Influence cubes tied: nothing for either player.',
      de: 'Jede kontrollierte Kammer bringt 1, 2 oder 3 Punkte, aufgedruckt auf dem Senatsplan. Gleichstand der Einflusswürfel: nichts für beide.',
      es: 'Cada Cámara controlada da 1, 2 o 3 puntos, impresos en el tablero del Senado. Empate de cubos de Influencia: nada para nadie.',
      it: 'Ogni Camera controllata dà 1, 2 o 3 punti, stampati sul tabellone del Senato. Parità di cubi Influenza: niente per nessuno.',
      nl: 'Elke beheerste Kamer levert 1, 2 of 3 punten op, gedrukt op het Senaatsbord. Gelijk aantal invloedblokjes: niets voor beiden.',
      pl: 'Każda kontrolowana Izba daje 1, 2 lub 3 punkty, nadrukowane na planszy Senatu. Remis kostek wpływu: nikt nic nie dostaje.',
      pt: 'Cada Câmara controlada dá 1, 2 ou 3 pontos, impressos no tabuleiro do Senado. Empate de cubos de influência: nada para ninguém.',
    },
  },
];
