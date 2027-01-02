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
    fr: 'À chaque mène, une seule équipe marque : 1 point par boule plus près du cochonnet que la meilleure boule adverse, 6 au plus, 3 en tête-à-tête. Si le but sort du jeu et qu’une seule équipe a encore des boules, elle marque 1 point par boule à jouer ; sinon, la mène est nulle.',
    en: 'In each end only one team scores: 1 point per boule closer to the jack than the other team’s best, 6 at most, 3 when playing one against one. If the jack goes out of play and only one team has boules left, it scores 1 point per boule still to play; otherwise the end is void.',
  },
  variants: {
    fr: 'Certains concours se jouent en 11 points ; l’objectif se règle dans l’éditeur du jeu.',
    en: 'Some competitions are played to 11 points; the target is set in the game editor.',
  },
  officialRules: 'https://www.fipjp.org/images/reglemts-rules2027/Reglement-petanque-2027_fr.pdf',
});
