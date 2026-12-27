import { QWIXX_REMINDER } from '@/catalog/scoring/qwixx.reminder';
import { defineGame } from '@/catalog/types';

export const qwixx = defineGame({
  id: 'qwixx',
  name: { fr: 'Qwixx', en: 'Qwixx' },
  category: 'dice',
  unconfirmed: true,
  box: { publisher: 'Gigamic', designers: ['Steffen Benndorf'], year: 2012, playMinutes: { min: 15, max: 15 }, minAge: 8 },
  rules: {
    finalScoring: true,
    allowNegative: true,
    maxPlayers: 5,
    sheetLines: [{ id: 'redRow' }, { id: 'yellowRow' }, { id: 'greenRow' }, { id: 'blueRow' }, { id: 'penalties', subtracts: true }],
  },
  scoringReminder: QWIXX_REMINDER,
  summary: {
    fr: 'Jeu de dés à feuilles : on coche des chiffres dans quatre rangées de couleur, toujours de gauche à droite. La partie s’arrête après quatre pénalités d’un joueur ou deux rangées fermées.',
    en: 'A roll-and-write dice game: cross off numbers in four coloured rows, always left to right. The game ends after one player’s fourth penalty or when two rows are locked.',
  },
  scoringHelp: {
    fr: 'Pour chaque rangée, le nombre de croix donne les points : 1, 3, 6, 10, 15, 21, 28… (1 croix = 1, 2 = 3, 3 = 6, etc.). Additionnez les quatre rangées et retirez 5 par pénalité.',
    en: 'For each row, the number of crosses gives the points: 1, 3, 6, 10, 15, 21, 28… (1 cross = 1, 2 = 3, 3 = 6, and so on). Add the four rows and subtract 5 per penalty.',
  },
});
