import type { ReminderEntry, ReminderText } from './types';

const HEIGHT: ReminderText = { fr: 'Hauteur', en: 'Height', de: 'Höhe', es: 'Altura', it: 'Altezza', nl: 'Hoogte', pl: 'Wysokość', pt: 'Altura' };

const SIDE_D: ReminderText = { fr: 'face D', en: 'side D', de: 'Seite D', es: 'cara D', it: 'lato D', nl: 'zijde D', pl: 'strona D', pt: 'lado D' };

/** The points of the base game's landscapes and animal cards. */
export const HARMONIES_REMINDER: readonly ReminderEntry[] = [
  { lines: ['trees'], scale: { unit: HEIGHT, points: [1, 3, 7] } },
  {
    lines: ['mountains'],
    scale: { unit: HEIGHT, points: [1, 3, 7] },
    facts: [
      {
        when: {
          fr: 'Isolée',
          en: 'On its own',
          de: 'Alleinstehend',
          es: 'Aislada',
          it: 'Isolata',
          nl: 'Alleenstaand',
          pl: 'Osamotniona',
          pt: 'Isolada',
        },
        points: 0,
      },
    ],
  },
  {
    lines: ['fields'],
    facts: [
      {
        when: {
          fr: 'Groupe de 2 jetons ou plus',
          en: 'Group of 2 tokens or more',
          de: 'Gruppe ab 2 Spielsteinen',
          es: 'Grupo de 2 fichas o más',
          it: 'Gruppo di 2 o più segnalini',
          nl: 'Groep van 2 of meer fiches',
          pl: 'Grupa co najmniej 2 żetonów',
          pt: 'Grupo de 2 ou mais fichas',
        },
        points: 5,
      },
    ],
  },
  {
    lines: ['buildings'],
    facts: [
      {
        when: {
          fr: 'Au moins 3 couleurs autour',
          en: 'At least 3 colours around it',
          de: 'Mindestens 3 Farben ringsum',
          es: 'Al menos 3 colores alrededor',
          it: 'Almeno 3 colori intorno',
          nl: 'Minstens 3 kleuren eromheen',
          pl: 'Co najmniej 3 kolory wokół',
          pt: 'Pelo menos 3 cores à volta',
        },
        points: 5,
      },
    ],
  },
  {
    lines: ['water'],
    side: { fr: 'face A', en: 'side A', de: 'Seite A', es: 'cara A', it: 'lato A', nl: 'zijde A', pl: 'strona A', pt: 'lado A' },
    scale: {
      unit: { fr: 'Longueur', en: 'Length', de: 'Länge', es: 'Longitud', it: 'Lunghezza', nl: 'Lengte', pl: 'Długość', pt: 'Extensão' },
      points: [0, 2, 5, 8, 11, 15],
    },
    facts: [
      {
        when: {
          fr: 'Chaque jeton de plus',
          en: 'Each further token',
          de: 'Jeder weitere Spielstein',
          es: 'Cada ficha adicional',
          it: 'Ogni segnalino in più',
          nl: 'Elke extra fiche',
          pl: 'Każdy kolejny żeton',
          pt: 'Cada ficha adicional',
        },
        points: 4,
      },
    ],
    note: {
      fr: 'Seule la meilleure rivière compte, mesurée au plus court.',
      en: 'Only the best river counts, measured by its shortest path.',
      de: 'Nur der beste Fluss zählt, auf dem kürzesten Weg gemessen.',
      es: 'Solo cuenta el mejor río, medido por el camino más corto.',
      it: 'Conta solo il fiume migliore, misurato lungo il percorso più breve.',
      nl: 'Alleen de beste rivier telt, gemeten langs de kortste weg.',
      pl: 'Liczy się tylko najlepsza rzeka, mierzona najkrótszą drogą.',
      pt: 'Só conta o melhor rio, medido pelo caminho mais curto.',
    },
  },
  {
    lines: ['water'],
    side: { fr: 'face B', en: 'side B', de: 'Seite B', es: 'cara B', it: 'lato B', nl: 'zijde B', pl: 'strona B', pt: 'lado B' },
    facts: [
      {
        when: { fr: 'Par île', en: 'Per island', de: 'Pro Insel', es: 'Por isla', it: 'Per isola', nl: 'Per eiland', pl: 'Za wyspę', pt: 'Por ilha' },
        points: 5,
      },
    ],
  },
  {
    lines: ['animals'],
    note: {
      fr: 'Par carte, le nombre le plus haut déjà libéré de son cube.',
      en: 'For each card, the highest number whose cube is gone.',
      de: 'Pro Karte die oberste Zahl, deren Würfel schon weg ist.',
      es: 'Por carta, el número más alto que ya no tiene su cubo.',
      it: 'Per ogni carta, il numero più in alto già liberato dal suo cubo.',
      nl: 'Per kaart het hoogste getal waarvan het blokje weg is.',
      pl: 'Za każdą kartę najwyższa liczba, z której zdjęto kostkę.',
      pt: 'Por carta, o número mais alto já sem o seu cubo.',
    },
  },
];

/** What Crescendo changes: its two modules, and the landscapes its boards' sides C and D count differently. */
export const CRESCENDO_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['sanctuaries'],
    facts: [
      {
        when: {
          fr: 'Par jeton voisin d’une de ses 2 couleurs',
          en: 'Per neighbouring token in either of its 2 colours',
          de: 'Pro benachbartem Spielstein in einer seiner 2 Farben',
          es: 'Por ficha vecina de uno de sus 2 colores',
          it: 'Per ogni segnalino vicino di uno dei suoi 2 colori',
          nl: 'Per aangrenzende fiche in een van de 2 kleuren',
          pl: 'Za sąsiedni żeton w jednym z jego 2 kolorów',
          pt: 'Por ficha vizinha de uma das suas 2 cores',
        },
        points: 3,
      },
    ],
  },
  {
    lines: ['whispers'],
    facts: [
      {
        when: {
          fr: 'Cube seul sur sa case',
          en: 'Cube alone on its space',
          de: 'Würfel allein auf seinem Feld',
          es: 'Cubo solo en su casilla',
          it: 'Cubo da solo sul suo spazio',
          nl: 'Blokje alleen op zijn vak',
          pl: 'Kostka sama na polu',
          pt: 'Cubo sozinho na sua casa',
        },
        points: 2,
      },
      {
        when: {
          fr: 'Avec un cube animal',
          en: 'With an animal cube',
          de: 'Mit einem Tierwürfel',
          es: 'Con un cubo de animal',
          it: 'Con un cubo animale',
          nl: 'Met een dierenblokje',
          pl: 'Z kostką zwierzęcia',
          pt: 'Com um cubo de animal',
        },
        points: 5,
      },
    ],
  },
  {
    lines: ['buildings'],
    side: { fr: 'face C', en: 'side C', de: 'Seite C', es: 'cara C', it: 'lato C', nl: 'zijde C', pl: 'strona C', pt: 'lado C' },
    facts: [
      {
        when: {
          fr: 'Au moins 4 couleurs autour',
          en: 'At least 4 colours around it',
          de: 'Mindestens 4 Farben ringsum',
          es: 'Al menos 4 colores alrededor',
          it: 'Almeno 4 colori intorno',
          nl: 'Minstens 4 kleuren eromheen',
          pl: 'Co najmniej 4 kolory wokół',
          pt: 'Pelo menos 4 cores à volta',
        },
        points: 8,
      },
    ],
  },
  {
    lines: ['trees'],
    side: SIDE_D,
    scale: { unit: HEIGHT, points: [2, 4, 9] },
    facts: [
      {
        when: {
          fr: 'Sur une case sèche',
          en: 'On a dry space',
          de: 'Auf einem trockenen Feld',
          es: 'En una casilla seca',
          it: 'Su uno spazio arido',
          nl: 'Op een droog vak',
          pl: 'Na suchym polu',
          pt: 'Numa casa seca',
        },
        points: 0,
      },
    ],
  },
  {
    lines: ['fields'],
    side: SIDE_D,
    facts: [
      {
        when: {
          fr: 'Groupe de 2 jetons ou plus, dont un hors case sèche',
          en: 'Group of 2 tokens or more, one of them off the dry spaces',
          de: 'Gruppe ab 2 Spielsteinen, einer davon nicht auf trockenem Feld',
          es: 'Grupo de 2 fichas o más, una de ellas fuera de casilla seca',
          it: 'Gruppo di 2 o più segnalini, di cui uno non su spazio arido',
          nl: 'Groep van 2 of meer fiches, waarvan één niet op een droog vak',
          pl: 'Grupa co najmniej 2 żetonów, w tym jeden poza suchym polem',
          pt: 'Grupo de 2 ou mais fichas, uma delas fora de casa seca',
        },
        points: 6,
      },
    ],
  },
];
