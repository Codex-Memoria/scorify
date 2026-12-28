import { SECOND } from './sharedPhrases';
import type { ReminderEntry, ReminderText } from './types';

const FIRST_LEFT_IN_COLUMN: ReminderText = {
  fr: 'Le premier nombre non barré de la colonne.',
  en: 'The first number not crossed off in the column.',
  de: 'Die erste nicht durchgestrichene Zahl der Spalte.',
  es: 'El primer número sin tachar de la columna.',
  it: 'Il primo numero non barrato della colonna.',
  nl: 'Het eerste niet doorgestreepte getal van de kolom.',
  pl: 'Pierwsza nieskreślona liczba w kolumnie.',
  pt: 'O primeiro número por riscar da coluna.',
};

/** Where the bottom of a Welcome To… sheet reads its points, and the ranking of the temp agencies. */
export const WELCOME_TO_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['cityPlans'],
    note: {
      fr: 'Points notés pour chaque plan réussi.',
      en: 'Points noted for each plan achieved.',
      de: 'Notierte Punkte jedes erfüllten Plans.',
      es: 'Puntos anotados por cada plan logrado.',
      it: 'Punti annotati per ogni piano realizzato.',
      nl: 'Genoteerde punten van elk behaald plan.',
      pl: 'Punkty zapisane za każdy zrealizowany plan.',
      pt: 'Pontos anotados por cada plano realizado.',
    },
  },
  {
    lines: ['parks'],
    note: {
      fr: 'Dans chaque rue, le premier nombre non barré.',
      en: 'In each street, the first number not crossed off.',
      de: 'In jeder Straße die erste nicht durchgestrichene Zahl.',
      es: 'En cada calle, el primer número sin tachar.',
      it: 'In ogni via, il primo numero non barrato.',
      nl: 'In elke straat het eerste niet doorgestreepte getal.',
      pl: 'Na każdej ulicy pierwsza nieskreślona liczba.',
      pt: 'Em cada rua, o primeiro número por riscar.',
    },
  },
  { lines: ['pools'], note: FIRST_LEFT_IN_COLUMN },
  {
    lines: ['tempAgencies'],
    facts: [
      {
        when: {
          fr: 'Au moins 6 cases barrées',
          en: 'At least 6 boxes crossed off',
          de: 'Mindestens 6 durchgestrichene Felder',
          es: 'Al menos 6 casillas tachadas',
          it: 'Almeno 6 caselle barrate',
          nl: 'Minstens 6 doorgestreepte vakjes',
          pl: 'Co najmniej 6 skreślonych pól',
          pt: 'Pelo menos 6 casas riscadas',
        },
        points: 7,
        players: { min: 1, max: 1 },
      },
      {
        when: {
          fr: 'Le plus de cases barrées',
          en: 'Most boxes crossed off',
          de: 'Die meisten durchgestrichenen Felder',
          es: 'Más casillas tachadas',
          it: 'Più caselle barrate',
          nl: 'Meeste doorgestreepte vakjes',
          pl: 'Najwięcej skreślonych pól',
          pt: 'Mais casas riscadas',
        },
        points: 7,
        players: { min: 2 },
      },
      {
        when: SECOND,
        points: 4,
        players: { min: 2 },
      },
      {
        when: { fr: 'Troisième', en: 'Third', de: 'Dritter', es: 'Tercero', it: 'Terzo', nl: 'Derde', pl: 'Trzeci', pt: 'Terceiro' },
        points: 1,
        players: { min: 3 },
      },
    ],
  },
  {
    lines: ['estates'],
    note: {
      fr: 'Pour chaque lotissement terminé, le premier nombre non barré de la colonne de sa taille.',
      en: 'For each completed estate, the first number not crossed off in the column of its size.',
      de: 'Für jede fertige Siedlung die erste nicht durchgestrichene Zahl in der Spalte ihrer Größe.',
      es: 'Por cada urbanización terminada, el primer número sin tachar de la columna de su tamaño.',
      it: 'Per ogni complesso completato, il primo numero non barrato della colonna della sua dimensione.',
      nl: 'Voor elke voltooide woonwijk het eerste niet doorgestreepte getal in de kolom van haar grootte.',
      pl: 'Za każde ukończone osiedle pierwsza nieskreślona liczba w kolumnie jego wielkości.',
      pt: 'Por cada loteamento terminado, o primeiro número por riscar da coluna do seu tamanho.',
    },
  },
  { lines: ['bisHouses'], note: FIRST_LEFT_IN_COLUMN },
  { lines: ['permitRefusals'], note: FIRST_LEFT_IN_COLUMN },
];
