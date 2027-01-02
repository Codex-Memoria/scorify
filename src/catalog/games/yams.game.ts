import { defineGame } from '@/catalog/types';

export const yams = defineGame({
  id: 'yams',
  name: { fr: 'Yams', en: 'Yahtzee' },
  aliases: ['Yatzy', 'Yathzee'],
  category: 'dice',
  box: { traditional: true },
  rules: { maxRounds: 13, minPlayers: 1, maxPlayers: 8, calculator: 'yams' },
  summary: {
    fr: 'On lance cinq dés jusqu’à trois fois pour réaliser des combinaisons, puis on inscrit le résultat dans une case de sa feuille. Après 13 tours, le plus haut total gagne.',
    en: 'Roll five dice up to three times to make combinations, then write the result in one box of your sheet. After 13 turns, the highest total wins.',
  },
  scoringHelp: {
    fr: 'Partie haute : as à six, on compte les dés de la valeur choisie ; 63 points ou plus donnent un bonus de 35. Partie basse : brelan et carré (somme des cinq dés), full 25, petite suite 30, grande suite 40, Yams 50, chance (somme des dés). Chaque tour, on remplit une case de son choix, à zéro si la combinaison manque ; chaque case ne sert qu’une fois. Chaque Yams de plus rapporte 100, si la case Yams vaut déjà 50.',
    en: 'Upper section: ones to sixes, count the dice of that value; 63 or more gives a 35-point bonus. Lower section: three and four of a kind (sum of all five dice), full house 25, small straight 30, large straight 40, Yahtzee 50, chance (sum of the dice). Each turn, fill one box of your choice, with zero if the combination is missing; each box is used once. Each extra Yahtzee earns 100, if the Yahtzee box already holds 50.',
  },
  variants: {
    fr: 'Les valeurs de la partie basse, la prime de la partie haute et le bonus d’un Yams supplémentaire varient selon les familles ; certaines feuilles ajoutent des cases (minimum, maximum…).',
    en: 'Lower-section values, the upper bonus and the bonus for an extra Yahtzee vary between families; some sheets add boxes (minimum, maximum…).',
  },
});
