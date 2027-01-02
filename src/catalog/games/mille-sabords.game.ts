import { defineGame } from '@/catalog/types';

export const milleSabords = defineGame({
  id: 'mille-sabords',
  name: { fr: 'Mille Sabords', en: 'Mille Sabords' },
  aliases: ['1000 Sabords'],
  category: 'dice',
  box: { publisher: 'Gigamic', designers: ['Haim Shafir'], year: 2012, playMinutes: { min: 20, max: 40 }, minAge: 8 },
  rules: { targetScore: 6000, onTarget: 'oneMoreRound', allowNegative: true, floorAtZero: true, scoreStep: 100, quickButtons: true, maxPlayers: 5 },
  summary: {
    fr: 'Jeu de dés de pirates : on relance tant qu’on ose, mais trois têtes de mort font tout perdre. Quand un joueur atteint 6 000 points, les autres jouent un dernier tour.',
    en: 'A pirate dice game: reroll as long as you dare, but three skulls lose everything. When a player reaches 6,000 points, the others play one last turn.',
  },
  scoringHelp: {
    fr: 'Combinaisons de faces identiques : 3 = 100, 4 = 200, 5 = 500, 6 = 1 000, 7 = 2 000, 8 = 4 000. Chaque diamant et chaque pièce vaut 100 en plus. Coffre plein (tous les dés rapportent) : +500. La carte tirée modifie le tour (pirate ×2, île aux têtes de mort…).',
    en: 'Sets of identical faces: 3 = 100, 4 = 200, 5 = 500, 6 = 1,000, 7 = 2,000, 8 = 4,000. Each diamond and coin is worth 100 more. Full chest (every die scores): +500. The card drawn changes the turn (pirate ×2, skull island…).',
  },
});
