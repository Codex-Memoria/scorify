import { defineGame } from '@/catalog/types';

export const rummikub = defineGame({
  id: 'rummikub',
  name: { fr: 'Rummikub', en: 'Rummikub' },
  aliases: ['Rummykub', 'Rummicub'],
  category: 'board',
  box: { publisher: 'Hasbro', designers: ['Ephraim Hertzano'], playMinutes: { min: 45, max: 45 }, minAge: 7 },
  rules: { allowNegative: true, maxPlayers: 4, roundTotal: 0 },
  summary: {
    fr: 'On pose des suites et des groupes de tuiles numérotées, en réarrangeant ce qui est déjà sur la table. Le premier à tout poser remporte la manche.',
    en: 'Lay runs and groups of numbered tiles, rearranging what is already on the table. The first to lay everything wins the round.',
  },
  scoringHelp: {
    fr: 'Les perdants marquent en négatif la somme de leurs tuiles restantes (joker : 30). Le gagnant marque la somme de ces pénalités en positif.',
    en: 'The losers score the sum of their remaining tiles as a negative (joker: 30). The winner scores the sum of those penalties as a positive.',
  },
});
