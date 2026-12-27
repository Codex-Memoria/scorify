import type { ReminderEntry } from './types';

/** The score pad of Château Combo. */
export const CHATEAU_COMBO_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['tableauCards'],
    facts: [
      {
        when: {
          fr: 'Carte face cachée',
          en: 'Face-down card',
          de: 'Verdeckte Karte',
          es: 'Carta boca abajo',
          it: 'Carta coperta',
          nl: 'Gedekte kaart',
          pl: 'Zakryta karta',
          pt: 'Carta virada para baixo',
        },
        points: 0,
      },
    ],
    note: {
      fr: 'Points du parchemin de chaque carte, notés à sa place. Il ne compte que votre propre jeu.',
      en: 'Points of each card’s scroll, written at its place. It only counts your own tableau.',
      de: 'Punkte der Schriftrolle jeder Karte, an ihrem Platz notiert. Sie zählt nur die eigene Auslage.',
      es: 'Puntos del pergamino de cada carta, anotados en su lugar. Solo cuenta tu propio tablero.',
      it: 'Punti della pergamena di ogni carta, segnati al suo posto. Conta solo il proprio tableau.',
      nl: 'Punten van de perkamentrol van elke kaart, op haar plaats genoteerd. Alleen je eigen kaarten tellen.',
      pl: 'Punkty ze zwoju każdej karty, wpisane w jej miejscu. Liczy się tylko własny układ.',
      pt: 'Pontos do pergaminho de cada carta, anotados no seu lugar. Só conta o próprio tableau.',
    },
  },
  {
    lines: ['keys'],
    facts: [
      {
        when: {
          fr: 'Par clé restante',
          en: 'Per key left',
          de: 'Pro übrigem Schlüssel',
          es: 'Por llave restante',
          it: 'Per chiave rimasta',
          nl: 'Per overgebleven sleutel',
          pl: 'Za pozostały klucz',
          pt: 'Por chave restante',
        },
        points: 1,
      },
    ],
  },
];
