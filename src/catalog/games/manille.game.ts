import { defineGame } from '@/catalog/types';

export const manille = defineGame({
  id: 'manille',
  name: { fr: 'Manille', en: 'Manille' },
  aliases: ['Manille coinchée', 'Manille parlée'],
  category: 'cards',
  box: { traditional: true },
  // On: its own sheet always shows the bar, the editor hides the setting, so its free entry keeps the bar as well (decision 0028).
  rules: { minPlayers: 4, maxPlayers: 4, teamPlay: true, rotatingDealer: true, calculator: 'manille', quickButtons: true },
  summary: {
    fr: 'Jeu de levées à 32 cartes en deux équipes de deux, où le dix, la manille, est la carte la plus forte. Chaque donne vaut 68 points ; seule l’équipe qui en fait plus de 34 marque.',
    en: 'A 32-card trick-taking game in two teams of two, where the ten, the manille, is the highest card. Each deal is worth 68 points; only the team that makes more than 34 scores.',
  },
  scoringHelp: {
    fr: 'Dix 5, as 4, roi 3, dame 2, valet 1, plus 1 point par pli : 68 par donne. L’équipe gagnante marque ses points au-dessus de 34 (42 à 26 : 8 points), doublés sans atout. À 34-34, la donne ne compte pas.',
    en: 'Ten 5, ace 4, king 3, queen 2, jack 1, plus 1 point per trick: 68 per deal. The winning team scores its points above 34 (42 to 26: 8 points), doubled without trumps. At 34-34 the deal does not count.',
  },
  variants: {
    fr: 'Il n’y a pas d’objectif officiel : fixez-en un avant la partie dans les réglages du jeu. La manille se joue muette, parlée ou coinchée ; les contrats de la coinchée ne sont pas gérés par le calculateur. Le contre et le surcontre s’activent dans les variantes du jeu.',
    en: 'There is no official target: set one before the game in the game settings. Manille is played silent, talking or coinchée; the coinchée contracts are not handled by the calculator. Doubling and redoubling can be turned on in the game variants.',
  },
});
