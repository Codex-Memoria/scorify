import { defineGame } from '@/catalog/types';

export const duckAndCover = defineGame({
  id: 'duck-and-cover',
  name: { fr: 'Duck & Cover', en: 'Duck & Cover' },
  aliases: ['Duck and Cover'],
  category: 'cards',
  box: { publisher: 'Captain Games', designers: ['Oussama Khelifati'], year: 2024, playMinutes: { min: 20, max: 20 }, minAge: 8 },
  rules: { winCondition: 'lowest', maxRounds: 3, allowNegative: true, maxPlayers: 7 },
  summary: {
    fr: 'On déplace les canards appelés pour couvrir une carte ou plonger à côté. Trois manches.',
    en: 'Move the called ducks to cover a card or dive beside it. Three rounds.',
  },
  scoringHelp: {
    fr: 'Additionnez les éclaboussures visibles (1 à 5) de vos piles. Si vous finissez la manche avec une seule pile, ce total devient négatif. Le plus petit total après 3 manches gagne.',
    en: 'Add up the visible splashes (1 to 5) on your piles. If you end the round with a single pile, that total becomes negative. The lowest total after 3 rounds wins.',
  },
  tieBreak: {
    fr: 'En cas d’égalité, celui qui a le moins de cartes visibles à la fin de la 3e manche gagne ; sinon, la victoire est partagée.',
    en: 'On a tie, whoever has the fewest visible cards at the end of round 3 wins; if still tied, they share the victory.',
  },
  variants: {
    fr: 'Variantes Compétition, Pression (négatifs doublés à la 3e manche), Coopérative.',
    en: 'Competition, Pressure (negatives doubled in round 3) and Co-op variants.',
  },
});
