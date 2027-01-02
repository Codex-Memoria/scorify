import { defineGame } from '@/catalog/types';

export const petanque = defineGame({
  id: 'petanque',
  name: { fr: 'Pétanque', en: 'Pétanque' },
  aliases: ['Boules'],
  category: 'outdoor',
  box: { traditional: true },
  rules: { targetScore: 13, minPlayers: 2, maxPlayers: 6, teamPlay: true, calculator: 'petanque' },
  summary: {
    fr: 'Deux équipes lancent leurs boules au plus près du cochonnet : en tête-à-tête, en doublette ou en triplette. La première équipe à 13 points gagne.',
    en: 'Two teams throw their boules as close as they can to the jack: one against one, in pairs or in threes. The first team to 13 points wins.',
  },
  scoringHelp: {
    fr: 'À chaque mène, une seule équipe marque : 1 point par boule plus près du cochonnet que la meilleure boule adverse, 6 au plus.',
    en: 'In each end only one team scores: 1 point per boule closer to the jack than the other team’s best, 6 at most.',
  },
  variants: {
    fr: 'Certains concours se jouent en 11 points ; l’objectif se règle dans l’éditeur du jeu.',
    en: 'Some competitions are played to 11 points; the target is set in the game editor.',
  },
  officialRules: 'https://fipjp.org/images/pdf/reglements/REGLEMENT-OFFICIEL-SPORT-PETANQUE.pdf',
});
