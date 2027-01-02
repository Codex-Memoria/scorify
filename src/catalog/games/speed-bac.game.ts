import { defineGame } from '@/catalog/types';

export const speedBac = defineGame({
  id: 'speed-bac',
  name: { fr: 'Speed Bac', en: 'Speed Bac' },
  aliases: ['Petit bac'],
  category: 'party',
  box: { publisher: 'ATM Gaming', year: 2022, playMinutes: { min: 15, max: 15 }, minAge: 10 },
  rules: { winCondition: 'lowest', targetScore: 40, maxPlayers: 7 },
  summary: {
    fr: 'Petit bac oral et simultané : on se débarrasse de ses cartes-lettres en donnant un mot sur les thèmes révélés. La partie s’arrête quand un joueur atteint 40.',
    en: 'A spoken, simultaneous categories game: get rid of your letter cards by giving a word for the revealed themes. The game ends when a player reaches 40.',
  },
  scoringHelp: {
    fr: 'Chaque éclair sur les cartes restées en main vaut 1 point de pénalité. Le plus petit total gagne.',
    en: 'Each lightning bolt on the cards left in your hand is 1 penalty point. The lowest total wins.',
  },
  variants: {
    fr: 'Version express : 3 cartes par joueur et objectif 20.',
    en: 'Express version: 3 cards each and a target of 20.',
  },
});
