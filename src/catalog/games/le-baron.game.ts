import { defineGame } from '@/catalog/types';

export const leBaron = defineGame({
  id: 'le-baron',
  name: { fr: 'Le Baron', en: 'Le Baron' },
  category: 'cards',
  box: { publisher: 'Gigamic', designers: ['Wolfgang Kramer'], playMinutes: { min: 30, max: 30 }, minAge: 8 },
  rules: { winCondition: 'lowest', finalScoring: true, maxPlayers: 10 },
  summary: {
    fr: 'On pose ses cartes dans cinq rangées ; la sixième carte, ou la sixième tête d’une même couleur, fait ramasser la rangée. Tout se compte à la fin.',
    en: 'Play your cards into five rows; the sixth card, or the sixth head of one colour, makes you take the row. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: '1 point de pénalité par tête de bœuf ramassée (les cartes Baron en valent 6). Le plus petit total gagne.',
    en: '1 penalty point per bull head taken (Baron cards are worth 6). The lowest total wins.',
  },
  variants: {
    fr: 'Variante : les têtes comptent en positif et le plus haut total gagne.',
    en: 'Variant: heads count as positive and the highest total wins.',
  },
});
