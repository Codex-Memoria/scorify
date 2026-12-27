import { defineGame } from '@/catalog/types';

export const skullKing = defineGame({
  id: 'skull-king',
  name: { fr: 'Skull King', en: 'Skull King' },
  category: 'cards',
  box: { publisher: "Grandpa Beck's Games", designers: ['Brent Beck', 'Jeffrey Beck'], year: 2013, playMinutes: { min: 30, max: 30 }, minAge: 8 },
  rules: { maxRounds: 10, allowNegative: true, scoreStep: 10, quickButtons: true, maxPlayers: 8, rotatingDealer: true },
  summary: {
    fr: 'Jeu de levées en 10 manches : à la manche N, chacun reçoit N cartes et annonce combien de levées il va faire. Il faut viser juste. Le plus haut total gagne.',
    en: 'A trick-taking game in 10 rounds: in round N, everyone gets N cards and bids how many tricks they will take. You need to hit your bid. The highest total wins.',
  },
  scoringHelp: {
    fr: 'Annonce réussie : 20 points par levée annoncée, plus les bonus (captures et cartes spéciales). Annonce ratée : −10 par levée d’écart. Annonce zéro : 10 × numéro de la manche si elle est réussie, sinon la même valeur en négatif.',
    en: 'Bid made: 20 points per trick bid, plus bonuses (captures and special cards). Bid missed: −10 per trick off. Zero bid: 10 × round number if made, otherwise the same value as a loss.',
  },
});
