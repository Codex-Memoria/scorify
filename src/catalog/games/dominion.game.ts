import { DOMINION_REMINDER } from '@/catalog/scoring/dominion.reminder';
import { defineGame } from '@/catalog/types';

export const dominion = defineGame({
  id: 'dominion',
  name: { fr: 'Dominion', en: 'Dominion' },
  category: 'board',
  unconfirmed: true,
  box: { publisher: 'Rio Grande Games', designers: ['Donald X. Vaccarino'], year: 2008, playMinutes: { min: 30, max: 30 } },
  rules: {
    finalScoring: true,
    allowNegative: true,
    maxPlayers: 4,
    sheetLines: [
      { id: 'estateCards' },
      { id: 'duchyCards' },
      { id: 'provinceCards' },
      { id: 'otherVictoryCards' },
      { id: 'curseCards', subtracts: true },
    ],
  },
  scoringReminder: DOMINION_REMINDER,
  summary: {
    fr: 'On construit son deck en achetant des cartes au fil de la partie. La partie s’arrête quand les provinces ou trois piles sont épuisées ; tout se compte à la fin.',
    en: 'Build your deck by buying cards during the game. It ends when the provinces or three piles run out; everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Comptez les cartes victoire de votre deck : domaine 1, duché 3, province 6. Chaque malédiction vaut −1. Certaines cartes Royaume rapportent aussi des points (jardins…).',
    en: 'Count the victory cards in your deck: estate 1, duchy 3, province 6. Each curse is worth −1. Some kingdom cards also score (gardens…).',
  },
});
