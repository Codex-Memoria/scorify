import { defineGame } from '@/catalog/types';

export const skyjo = defineGame({
  id: 'skyjo',
  name: { fr: 'Skyjo', en: 'Skyjo' },
  category: 'cards',
  box: { publisher: 'Magilano', designers: ['Alexander Bernhardt'], year: 2015, playMinutes: { min: 30, max: 30 }, minAge: 8 },
  rules: {
    winCondition: 'lowest',
    targetScore: 100,
    allowNegative: true,
    maxPlayers: 8,
    rotatingDealer: true,
    calculator: 'skyjo',
  },
  summary: {
    fr: 'Chacun essaie d’avoir la grille de cartes la plus faible. Une manche s’arrête quand un joueur a retourné toutes ses cartes ; la partie, quand quelqu’un atteint 100 points. Le plus petit total gagne.',
    en: 'Everyone tries to end with the lowest grid of cards. A round stops when a player has turned all their cards; the game ends when someone reaches 100 points. The lowest total wins.',
  },
  scoringHelp: {
    fr: 'À la fin de la manche, additionnez les cartes de votre grille (de −2 à 12). Trois cartes identiques visibles dans une colonne sont défaussées et ne comptent pas. Si celui qui a fini la manche n’est pas strictement seul avec le plus petit score (une égalité ne suffit pas), son score de manche est doublé, s’il est positif.',
    en: 'At the end of the round, add up the cards in your grid (from −2 to 12). Three identical face-up cards in a column are discarded and do not count. If the player who ended the round is not strictly alone with the lowest score (a tie is not enough), their round score is doubled when positive.',
  },
});
