import { defineGame } from '@/catalog/types';

export const presages = defineGame({
  id: 'presages',
  name: { fr: 'Présages', en: 'Présages' },
  category: 'cards',
  box: { publisher: 'Spiral Éditions', designers: ['Maxime Rambourg'], year: 2025, playMinutes: { min: 30, max: 30 } },
  rules: { targetScore: 2, teamPlay: true, minPlayers: 4, maxPlayers: 6, calculator: 'wins' },
  summary: {
    fr: 'Jeu de plis en équipes avec des cartes à pouvoir. La manche va à l’équipe dont un membre finit un tour avec une seule carte ; deux manches gagnent la partie.',
    en: 'A team trick-taking game with power cards. The round goes to the team one of whose members ends a turn with a single card; two rounds win the game.',
  },
  scoringHelp: {
    fr: 'Le jeu ne compte pas de points : saisissez 1 point pour le gagnant de chaque manche.',
    en: 'The game has no points: enter 1 point for the winner of each round.',
  },
});
