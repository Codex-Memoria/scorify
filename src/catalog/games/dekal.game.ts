import { defineGame } from '@/catalog/types';

export const dekal = defineGame({
  id: 'dekal',
  name: { fr: 'Dékal', en: 'Dékal' },
  category: 'cards',
  box: { publisher: 'Gigamic', designers: ['Claude Clément'], playMinutes: { min: 15, max: 15 }, minAge: 7 },
  rules: { winCondition: 'lowest', finalScoring: true, maxPlayers: 6 },
  summary: {
    fr: 'On construit une grille de 4 × 4 cartes en glissant une carte par tour. Tout se compte à la fin.',
    en: 'Build a 4 × 4 grid of cards, sliding one card in each turn. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Toutes les cartes voisines (côte à côte, pas en diagonale) de même valeur s’annulent ; additionnez les cartes restantes. Le plus petit total gagne.',
    en: 'All neighbouring cards (side by side, not diagonal) of the same value cancel out; add up the other cards. The lowest total wins.',
  },
  tieBreak: {
    fr: 'En cas d’égalité, celui qui a le moins de cartes restantes gagne ; sinon, la victoire est partagée.',
    en: 'On a tie, whoever has the fewest cards left wins; if still tied, they share the victory.',
  },
  variants: {
    fr: 'Pour une partie plus longue, enchaînez les manches jusqu’à ce qu’un joueur atteigne 100.',
    en: 'For a longer game, play rounds until a player reaches 100.',
  },
});
