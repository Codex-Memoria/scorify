import { defineGame } from '@/catalog/types';

export const cabanga = defineGame({
  id: 'cabanga',
  name: { fr: 'Cabanga', en: 'Cabanga' },
  category: 'cards',
  box: { publisher: 'Gigamic', designers: ['Michael Modler'], playMinutes: { min: 20, max: 20 }, minAge: 8 },
  rules: { winCondition: 'lowest', targetScore: 18, minPlayers: 3, maxPlayers: 6 },
  summary: {
    fr: 'On vide sa main en jouant dans les écarts entre les valeurs posées ; ouvrir un écart permet aux autres de vous refiler des cartes. La partie s’arrête quand un joueur atteint 18.',
    en: 'Empty your hand by playing into the gaps between values; opening a gap lets the others pass you cards. The game ends when a player reaches 18.',
  },
  scoringHelp: {
    fr: 'Chaque carte restée en main coûte 1 point (valeurs 1–3 et 16–18), 2 points (4–6 et 13–15) ou 3 points (7–12). Le plus petit total gagne.',
    en: 'Each card left in hand costs 1 point (values 1–3 and 16–18), 2 points (4–6 and 13–15) or 3 points (7–12). The lowest total wins.',
  },
});
