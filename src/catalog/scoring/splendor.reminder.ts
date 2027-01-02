import type { ReminderEntry } from './types';

/** The prestige points of every noble tile. */
export const NOBLE_POINTS = 3;

/** The development cards of Splendor, added up by colour, and its nobles. */
export const SPLENDOR_REMINDER: readonly ReminderEntry[] = [
  {
    lines: ['whiteCards', 'blueCards', 'greenCards', 'redCards', 'blackCards'],
    facts: [
      {
        when: {
          fr: 'Carte sans nombre, ou seulement réservée',
          en: 'Card without a number, or only reserved',
          de: 'Karte ohne Zahl oder nur reserviert',
          es: 'Carta sin número, o solo reservada',
          it: 'Carta senza numero, o solo prenotata',
          nl: 'Kaart zonder getal, of alleen gereserveerd',
          pl: 'Karta bez liczby albo tylko zarezerwowana',
          pt: 'Carta sem número, ou apenas reservada',
        },
        points: 0,
      },
    ],
    note: {
      fr: 'Points inscrits sur les cartes achetées, à additionner par couleur.',
      en: 'Points printed on the cards bought, added up for each colour.',
      de: 'Aufgedruckte Punkte der gekauften Karten, je Farbe addiert.',
      es: 'Puntos impresos en las cartas compradas, sumados por color.',
      it: 'Punti stampati sulle carte comprate, sommati per colore.',
      nl: 'Punten op de gekochte kaarten, opgeteld per kleur.',
      pl: 'Punkty nadrukowane na kupionych kartach, zsumowane według koloru.',
      pt: 'Pontos impressos nas cartas compradas, somados por cor.',
    },
  },
  {
    lines: ['nobles'],
    facts: [
      {
        when: {
          fr: 'Par noble',
          en: 'Per noble',
          de: 'Pro Adligem',
          es: 'Por noble',
          it: 'Per nobile',
          nl: 'Per edele',
          pl: 'Za arystokratę',
          pt: 'Por nobre',
        },
        points: NOBLE_POINTS,
      },
    ],
  },
];
