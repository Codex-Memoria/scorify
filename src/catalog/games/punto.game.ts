import { defineGame } from '@/catalog/types';

export const punto = defineGame({
  id: 'punto',
  name: { fr: 'Punto', en: 'Punto' },
  category: 'cards',
  box: { publisher: 'Game Factory', designers: ['Bernhard Weber'], year: 2018, playMinutes: { min: 15, max: 20 }, minAge: 7 },
  rules: { targetScore: 2, maxPlayers: 4, calculator: 'wins' },
  summary: {
    fr: 'On pose des cartes à côté d’une autre ou sur une carte plus faible pour aligner les siennes. La première ligne complète gagne la manche ; deux manches gagnent la partie.',
    en: 'Place cards next to another or on a lower one to line up your own. The first complete line wins the round; two rounds win the game.',
  },
  scoringHelp: {
    fr: 'Le jeu ne compte pas de points : saisissez 1 point pour le gagnant de chaque manche.',
    en: 'The game has no points: enter 1 point for the winner of each round.',
  },
});
