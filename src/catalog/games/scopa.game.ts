import { defineGame } from '@/catalog/types';

export const scopa = defineGame({
  id: 'scopa',
  name: { fr: 'Scopa', en: 'Scopa' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  rules: { targetScore: 11, rotatingDealer: true },
  summary: {
    fr: 'Jeu de cartes italien : avec une carte de sa main, on ramasse sur la table une carte de même valeur, ou plusieurs dont la somme est égale. Vider la table d’un coup fait une scopa. La partie s’arrête quand quelqu’un atteint 11 points ; le plus haut total gagne.',
    en: 'An Italian card game: with a card from your hand, take a card of the same value from the table, or several that add up to it. Clearing the table in one go is a scopa. The game ends when someone reaches 11 points; the highest total wins.',
  },
  scoringHelp: {
    fr: 'À chaque manche : 1 point par scopa, 1 pour le plus de cartes, 1 pour le plus de deniers (ou de carreaux), 1 pour le 7 de deniers et 1 pour la meilleure primiera. À égalité, personne ne marque le point. Primiera : additionnez votre meilleure carte de chaque couleur (7 : 21, 6 : 18, as : 16, 5 : 15, 4 : 14, 3 : 13, 2 : 12, figure : 10). Il faut une carte de chaque couleur pour prétendre à la primiera. Ramasser les dernières cartes de la manche ne fait pas de scopa.',
    en: 'Each round: 1 point per scopa, 1 for the most cards, 1 for the most coins (or diamonds), 1 for the seven of coins and 1 for the best primiera. On a tie, nobody scores the point. Primiera: add up your best card in each suit (7: 21, 6: 18, ace: 16, 5: 15, 4: 14, 3: 13, 2: 12, face card: 10). Only a player with a card in every suit can win the primiera. Taking the last cards of the round is not a scopa.',
  },
  variants: {
    fr: 'À 4 ou 6, on joue en deux équipes : activez « Jeu en équipes » dans les réglages du jeu. Certaines tables jouent en 16 ou 21 points. En cas d’égalité à la fin, on joue une manche de plus.',
    en: 'With 4 or 6 players, play in two teams: turn on “Team game” in the game settings. Some tables play to 16 or 21 points. If the end is tied, play one more round.',
  },
});
