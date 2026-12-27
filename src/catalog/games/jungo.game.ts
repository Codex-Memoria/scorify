import { defineGame } from '@/catalog/types';

export const jungo = defineGame({
  id: 'jungo',
  name: { fr: 'Jungo', en: 'Jungo' },
  category: 'cards',
  box: { publisher: 'Cocktail Games', designers: ['Toshiki Arao'], year: 2025, playMinutes: { min: 15, max: 15 }, minAge: 10 },
  rules: { targetScore: 2, minPlayers: 3, maxPlayers: 5, calculator: 'wins' },
  summary: {
    fr: 'On ne réorganise jamais sa main ; on bat la combinaison posée avec des cartes voisines dans sa main. Le premier à vider sa main gagne la manche.',
    en: 'Never reorder your hand; beat the combination on the table with cards that sit next to each other in your hand. The first to empty their hand wins the round.',
  },
  scoringHelp: {
    fr: 'Le jeu ne compte pas de points : saisissez 1 point pour le gagnant de chaque manche.',
    en: 'The game has no points: enter 1 point for the winner of each round.',
  },
  variants: {
    fr: 'Sans points, le premier à vider sa main gagne la partie.',
    en: 'Without points, the first to empty their hand wins the game.',
  },
});
