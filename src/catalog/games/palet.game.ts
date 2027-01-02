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
    fr: 'À chaque mène, une seule équipe marque : 1 point par palet plus près du maître que le meilleur palet adverse. Un palet posé sur le maître bat tous les autres. À égalité de distance, personne ne marque.',
    en: 'In each round only one team scores: 1 point per disc closer to the master than the other team’s best. A disc lying on the master beats all the others. At equal distance, nobody scores.',
  },
  variants: {
    fr: 'En compétition, les finales se jouent en 15 points ; l’objectif se règle dans l’éditeur du jeu.',
    en: 'In competitions, finals are played to 15 points; the target is set in the game editor.',
  },
});
