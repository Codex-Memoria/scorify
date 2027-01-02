import { defineGame } from '@/catalog/types';

export const levelEight = defineGame({
  id: 'level-8',
  name: { fr: 'Level 8', en: 'Level 8' },
  aliases: ['Niveau 8', 'Level Eight'],
  category: 'cards',
  box: { publisher: 'Ravensburger', minAge: 8 },
  rules: { targetScore: 8, maxPlayers: 6 },
  summary: {
    fr: 'On doit réaliser huit combinaisons imposées, l’une après l’autre. Le premier à terminer le niveau 8 gagne.',
    en: 'Complete eight required sets, one after the other. The first to finish level 8 wins.',
  },
  scoringHelp: {
    fr: 'Votre score est votre niveau. À chaque manche : +2 pour celui qui vide sa main, +1 pour ceux qui ont posé leur combinaison, 0 sinon.',
    en: 'Your score is your level. Each round: +2 for whoever empties their hand, +1 for those who laid their set, 0 otherwise.',
  },
});
