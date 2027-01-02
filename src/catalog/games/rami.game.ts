import { defineGame } from '@/catalog/types';

export const rami = defineGame({
  id: 'rami',
  name: { fr: 'Rami', en: 'Rummy' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  rules: { winCondition: 'lowest', targetScore: 1000, rotatingDealer: true },
  summary: {
    fr: 'Jeu de combinaisons à deux jeux de cartes : on pose des brelans, des carrés et des suites pour vider sa main le premier, ce qui termine la manche. La partie s’arrête quand quelqu’un atteint 1 000 points ; le plus petit total gagne.',
    en: 'A melding game with two decks: lay sets and runs to be the first to empty your hand, which ends the round. The game ends when someone reaches 1,000 points; the lowest total wins.',
  },
  scoringHelp: {
    fr: 'Qui a vidé sa main marque 0. Les autres comptent les cartes qui leur restent : du 2 au 10 leur valeur, les figures 10, l’as 11, le joker 20.',
    en: 'Whoever emptied their hand scores 0. The others count the cards they have left: two to ten at face value, face cards 10, aces 11, jokers 20.',
  },
  variants: {
    fr: 'Selon les tables, qui n’a encore rien posé marque 100, une main posée d’un seul coup double les points des autres, et le joker vaut 25 ou 50. L’objectif varie aussi : changez-le avant la partie, ou fixez plutôt un nombre de manches.',
    en: 'At some tables, a player who has laid nothing yet scores 100, a hand laid all at once doubles the others’ points, and a joker counts 25 or 50. The target varies too: change it before the game, or set a number of rounds instead.',
  },
});
