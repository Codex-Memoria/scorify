import { defineGame } from '@/catalog/types';

export const unoFlip = defineGame({
  id: 'uno-flip',
  name: { fr: 'Uno Flip', en: 'Uno Flip' },
  category: 'cards',
  box: { publisher: 'Mattel', year: 2019, playMinutes: { min: 15, max: 15 }, minAge: 7 },
  rules: { targetScore: 500, maxPlayers: 10, rotatingDealer: true, calculator: 'unoFlip' },
  summary: {
    fr: 'Uno à deux faces : la carte Flip retourne toutes les cartes et fait passer de la face claire à la face sombre, aux pénalités bien plus dures. Le premier à 500 points gagne.',
    en: 'A two-sided Uno: the Flip card turns every card over, from the light side to the much harsher dark side. The first to 500 points wins.',
  },
  scoringHelp: {
    fr: 'Le gagnant de la manche marque les cartes restées chez les autres, comptées sur la face où la manche s’est terminée. Face claire : chiffres à leur valeur, +1 10, Inversion, Passer et Flip 20, carte blanche 40, carte blanche +2 50. Face sombre : +5, Inversion et Flip 20, Passer tous un tour 30, carte blanche 40, carte blanche Piger une couleur 60.',
    en: 'The round winner scores the cards left in the others’ hands, counted on the side the round ended on. Light side: numbers at face value, Draw One 10, Reverse, Skip and Flip 20, Wild 40, Wild Draw Two 50. Dark side: Draw Five, Reverse and Flip 20, Skip Everyone 30, Wild 40, Wild Draw Color 60.',
  },
  variants: {
    fr: 'Variante de la règle : chacun compte les cartes qui lui restent en main, et quand un joueur atteint 500 points, le plus petit total gagne (réglez « Plus petit score gagne »).',
    en: 'A variant from the rules: everyone counts the cards left in their own hand, and when a player reaches 500 points the lowest total wins (set “Lowest score wins”).',
  },
});
