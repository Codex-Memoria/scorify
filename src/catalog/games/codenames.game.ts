import { defineGame } from '@/catalog/types';

export const codenames = defineGame({
  id: 'codenames',
  name: { fr: 'Codenames', en: 'Codenames' },
  category: 'party',
  box: { publisher: 'Iello', designers: ['Vlaada Chvátil'], year: 2015, playMinutes: { min: 15, max: 15 }, minAge: 10 },
  rules: { teamPlay: true, minPlayers: 4, maxPlayers: 12 },
  summary: {
    fr: 'Deux équipes : l’espion de chaque équipe fait deviner ses mots avec un seul indice à la fois, sans tomber sur l’assassin.',
    en: 'Two teams: each team’s spymaster gets their words guessed with one clue at a time, without hitting the assassin.',
  },
  scoringHelp: {
    fr: 'Le jeu ne compte pas de points : saisissez 1 point pour l’équipe qui remporte la manche, et jouez le nombre de manches voulu.',
    en: 'The game has no points: enter 1 point for the team that wins the round, and play as many rounds as you like.',
  },
});
