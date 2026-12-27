import { PRINTED_ON_CARDS } from './sharedPhrases';
import type { ReminderEntry } from './types';

/** Where the points of an Everdell city are read. */
export const EVERDELL_REMINDER: readonly ReminderEntry[] = [
  { lines: ['cards'], note: PRINTED_ON_CARDS },
  {
    lines: ['pointTokens'],
    note: {
      fr: 'Points inscrits sur les jetons.',
      en: 'Points printed on the tokens.',
      de: 'Auf den Markern aufgedruckte Punkte.',
      es: 'Puntos impresos en las fichas.',
      it: 'Punti stampati sui segnalini.',
      nl: 'Punten die op de fiches staan.',
      pl: 'Punkty nadrukowane na żetonach.',
      pt: 'Pontos impressos nas fichas.',
    },
  },
  {
    lines: ['prosperity'],
    note: {
      fr: 'Bonus des cartes violettes.',
      en: 'Bonuses of the purple cards.',
      de: 'Boni der violetten Karten.',
      es: 'Bonificaciones de las cartas moradas.',
      it: 'Bonus delle carte viola.',
      nl: 'Bonussen van de paarse kaarten.',
      pl: 'Premie z fioletowych kart.',
      pt: 'Bónus das cartas roxas.',
    },
  },
  {
    lines: ['journey'],
    note: {
      fr: 'Points de la case de chaque ouvrier envoyé en voyage.',
      en: 'Points of the space of each worker sent on a journey.',
      de: 'Punkte des Feldes jedes auf Reisen geschickten Arbeiters.',
      es: 'Puntos de la casilla de cada trabajador enviado de viaje.',
      it: 'Punti dello spazio di ogni lavoratore mandato in viaggio.',
      nl: 'Punten van het vak van elke werker die op reis is.',
      pl: 'Punkty pola każdego robotnika wysłanego w podróż.',
      pt: 'Pontos da casa de cada trabalhador enviado em viagem.',
    },
  },
  {
    lines: ['events'],
    note: {
      fr: 'Points inscrits sur les événements réalisés.',
      en: 'Points printed on the events achieved.',
      de: 'Aufgedruckte Punkte der erfüllten Ereignisse.',
      es: 'Puntos impresos en los eventos logrados.',
      it: 'Punti stampati sugli eventi realizzati.',
      nl: 'Punten die op de behaalde gebeurtenissen staan.',
      pl: 'Punkty nadrukowane na zrealizowanych wydarzeniach.',
      pt: 'Pontos impressos nos eventos realizados.',
    },
  },
];
