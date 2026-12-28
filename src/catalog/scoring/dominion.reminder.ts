import { PER_CARD } from './sharedPhrases';
import type { ReminderEntry } from './types';

/** The victory cards and curses of a Dominion deck. */
export const DOMINION_REMINDER: readonly ReminderEntry[] = [
  { lines: ['estateCards'], isRate: true, facts: [{ when: PER_CARD, points: 1 }] },
  { lines: ['duchyCards'], isRate: true, facts: [{ when: PER_CARD, points: 3 }] },
  { lines: ['provinceCards'], isRate: true, facts: [{ when: PER_CARD, points: 6 }] },
  {
    lines: ['otherVictoryCards'],
    facts: [
      {
        when: {
          fr: 'Jardins, par lot complet de 10 cartes du deck',
          en: 'Gardens, per full 10 cards in the deck',
          de: 'Gärten, pro volle 10 Karten im Deck',
          es: 'Jardines, por cada 10 cartas completas del mazo',
          it: 'Giardini, ogni 10 carte complete del mazzo',
          nl: 'Tuinen, per volle 10 kaarten in de stapel',
          pl: 'Ogrody, za każde pełne 10 kart w talii',
          pt: 'Jardins, por cada 10 cartas completas do baralho',
        },
        points: 1,
      },
    ],
    note: {
      fr: 'Les autres, selon leur texte.',
      en: 'The others, as their text says.',
      de: 'Die anderen nach ihrem Text.',
      es: 'Las demás, según su texto.',
      it: 'Le altre, secondo il loro testo.',
      nl: 'De andere volgens hun tekst.',
      pl: 'Pozostałe według ich tekstu.',
      pt: 'As outras, segundo o seu texto.',
    },
  },
  { lines: ['curseCards'], isRate: true, facts: [{ when: PER_CARD, points: 1 }] },
];
