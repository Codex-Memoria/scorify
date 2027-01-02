import { defineGame } from '@/catalog/types';

export const palet = defineGame({
  id: 'palet',
  name: { fr: 'Palet breton', en: 'Breton palet' },
  aliases: ['Palets bretons', 'Palet sur planche'],
  category: 'outdoor',
  box: { traditional: true },
  rules: { targetScore: 12, minPlayers: 2, maxPlayers: 6, teamPlay: true, calculator: 'palet' },
  summary: {
    fr: 'On lance des palets de fonte sur une planche, au plus près du maître, le petit palet lancé en premier. La première équipe à 12 points gagne.',
    en: 'Cast-iron discs are thrown onto a board, as close as possible to the master, the small disc thrown first. The first team to 12 points wins.',
  },
  scoringHelp: {
    fr: 'À chaque mène, une seule équipe marque : 1 point par palet plus près du maître que le meilleur palet adverse.',
    en: 'In each round only one team scores: 1 point per disc closer to the master than the other team’s best.',
  },
  variants: {
    fr: 'La belle, quand chaque équipe a gagné une partie, se joue en 15 points.',
    en: 'The decider, when each team has won a game, is played to 15 points.',
  },
});
