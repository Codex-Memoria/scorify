import { PRINTED_ON_CARDS } from './sharedPhrases';
import type { ReminderEntry } from './types';

/** The score pad of Wingspan. */
export const WINGSPAN_REMINDER: readonly ReminderEntry[] = [
  { lines: ['birds', 'bonusCards'], note: PRINTED_ON_CARDS },
  {
    lines: ['roundGoals'],
    note: {
      fr: 'Points indiqués sur le plateau des objectifs.',
      en: 'Points shown on the goal board.',
      de: 'Auf dem Zieltableau angegebene Punkte.',
      es: 'Puntos indicados en el tablero de objetivos.',
      it: 'Punti indicati sulla plancia degli obiettivi.',
      nl: 'Punten die op het doelenbord staan.',
      pl: 'Punkty podane na planszy celów.',
      pt: 'Pontos indicados no tabuleiro de objetivos.',
    },
  },
  {
    lines: ['eggs', 'cachedFood', 'tuckedCards'],
    facts: [
      {
        when: {
          fr: 'Par œuf, nourriture ou carte',
          en: 'Per egg, food or card',
          de: 'Pro Ei, Futter oder Karte',
          es: 'Por huevo, comida o carta',
          it: 'Per uovo, cibo o carta',
          nl: 'Per ei, voedsel of kaart',
          pl: 'Za jajo, pokarm lub kartę',
          pt: 'Por ovo, comida ou carta',
        },
        points: 1,
      },
    ],
  },
];
