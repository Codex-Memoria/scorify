import { NOBLE_POINTS, SPLENDOR_REMINDER } from '@/catalog/scoring/splendor.reminder';
import { defineGame } from '@/catalog/types';

export const splendor = defineGame({
  id: 'splendor',
  name: { fr: 'Splendor', en: 'Splendor' },
  category: 'board',
  unconfirmed: true,
  box: { publisher: 'Space Cowboys', designers: ['Marc André'], year: 2014, playMinutes: { min: 30, max: 30 }, minAge: 10 },
  rules: {
    finalScoring: true,
    maxPlayers: 4,
    sheetLines: [
      { id: 'whiteCards' },
      { id: 'blueCards' },
      { id: 'greenCards' },
      { id: 'redCards' },
      { id: 'blackCards' },
      { id: 'nobles', pointsEach: NOBLE_POINTS },
    ],
  },
  scoringReminder: SPLENDOR_REMINDER,
  summary: {
    fr: 'On collecte des gemmes pour acheter des cartes de développement et attirer des nobles. Quand un joueur atteint 15 points de prestige, on finit le tour.',
    en: 'Collect gems to buy development cards and attract nobles. When a player reaches 15 prestige points, finish the round.',
  },
  scoringHelp: {
    fr: 'Additionnez les points de prestige de vos cartes et de vos nobles (3 chacun).',
    en: 'Add the prestige points on your cards and nobles (3 each).',
  },
  tieBreak: {
    fr: 'En cas d’égalité, celui qui a acheté le moins de cartes développement gagne.',
    en: 'On a tie, whoever bought the fewest development cards wins.',
  },
});
