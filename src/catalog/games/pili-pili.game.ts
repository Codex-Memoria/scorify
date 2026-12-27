import { defineGame } from '@/catalog/types';

export const piliPili = defineGame({
  id: 'pili-pili',
  name: { fr: 'Pili Pili', en: 'Pili Pili' },
  category: 'cards',
  box: { publisher: 'ATM Gaming', designers: ['Ben & JB'], year: 2025, playMinutes: { min: 20, max: 20 }, minAge: 8 },
  rules: { winCondition: 'lowest', targetScore: 7, minPlayers: 2, maxPlayers: 8 },
  summary: {
    fr: 'Jeu de plis : chacun annonce combien de plis il va faire, puis on joue les cartes de 1 à 55. La partie s’arrête quand un joueur atteint 7 Pilis.',
    en: 'A trick-taking game: everyone bids how many tricks they will take, then the cards 1 to 55 are played. The game ends when a player reaches 7 Pilis.',
  },
  scoringHelp: {
    fr: 'Chaque pli d’écart avec son annonce coûte 1 Pili. Le moins de Pilis gagne.',
    en: 'Each trick off your bid costs 1 Pili. Fewest Pilis wins.',
  },
});
