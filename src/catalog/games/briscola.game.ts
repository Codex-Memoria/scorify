import { defineGame } from '@/catalog/types';

export const briscola = defineGame({
  id: 'briscola',
  name: { fr: 'Briscola', en: 'Briscola' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  rules: { targetScore: 3, rotatingDealer: true },
  summary: {
    fr: 'Jeu de levées italien à 40 cartes, avec un atout, la briscola, et sans obligation de fournir. Il y a 120 points dans le paquet : qui en fait au moins 61 gagne la manche. Le premier à 3 manches gagne la partie.',
    en: 'An Italian trick-taking game with 40 cards, a trump suit, the briscola, and no duty to follow suit. There are 120 points in the deck: whoever takes at least 61 wins the round. The first to win 3 rounds wins the game.',
  },
  scoringHelp: {
    fr: 'À la fin de la manche, comptez vos plis : as 11, trois 10, roi 4, cavalier 3, valet 2, les autres 0. Saisissez 1 pour le gagnant et 0 pour les autres ; à 60 partout, personne ne marque.',
    en: 'At the end of the round, count your tricks: ace 11, three 10, king 4, knight 3, jack 2, the others 0. Enter 1 for the winner and 0 for the others; at 60 all, nobody scores.',
  },
  variants: {
    fr: 'À 4 ou 6, on joue en deux équipes : activez « Jeu en équipes » dans les réglages du jeu. Pour une partie courte, mettez l’objectif à 2. Avec des cartes françaises, la dame remplace le cavalier.',
    en: 'With 4 or 6 players, play in two teams: turn on “Team game” in the game settings. For a short game, set the target to 2. With French cards, the queen stands for the knight.',
  },
});
