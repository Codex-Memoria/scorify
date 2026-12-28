import { defineGame } from '@/catalog/types';

export const dixit = defineGame({
  id: 'dixit',
  name: { fr: 'Dixit', en: 'Dixit' },
  category: 'party',
  box: { publisher: 'Libellud', designers: ['Jean-Louis Roubira'], year: 2008, playMinutes: { min: 30, max: 30 }, minAge: 8 },
  rules: { targetScore: 30, minPlayers: 3, maxPlayers: 8 },
  summary: {
    fr: 'Le conteur donne un indice pour une carte illustrée ; les autres proposent une carte qui colle, puis tout le monde vote. La partie s’arrête quand un joueur atteint 30 points.',
    en: 'The storyteller gives a clue for an illustrated card; the others offer a card that fits, then everyone votes. The game ends when a player reaches 30 points.',
  },
  scoringHelp: {
    fr: 'Si tout le monde ou personne ne trouve la carte du conteur : le conteur marque 0, les autres 2. Sinon : le conteur et ceux qui l’ont trouvée marquent 3. Chacun marque aussi 1 par vote reçu sur sa carte (sauf le conteur).',
    en: 'If everyone or no one finds the storyteller’s card: the storyteller scores 0, the others 2. Otherwise: the storyteller and those who found it score 3. Each player also scores 1 per vote on their card (except the storyteller).',
  },
});
