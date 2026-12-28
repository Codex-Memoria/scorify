import { defineGame } from '@/catalog/types';

export const uno = defineGame({
  id: 'uno',
  name: { fr: 'Uno', en: 'Uno' },
  category: 'cards',
  box: { publisher: 'Mattel', designers: ['Merle Robbins'], year: 1971, playMinutes: { min: 15, max: 15 }, minAge: 7 },
  rules: { targetScore: 500, maxPlayers: 10, rotatingDealer: true, calculator: 'uno' },
  summary: {
    fr: 'Chacun essaie de se débarrasser de ses cartes en suivant la couleur ou le chiffre. Le premier qui n’a plus de cartes remporte la manche. Le premier à 500 points gagne.',
    en: 'Everyone tries to get rid of their cards by matching colour or number. The first with no cards left wins the round. The first to 500 points wins.',
  },
  scoringHelp: {
    fr: 'Le gagnant de la manche marque la valeur des cartes restant aux autres : chiffres à leur valeur, +2, inversion et passe 20 points, joker et +4 50 points. Les autres marquent 0. Les cartes bonus de certaines éditions valent 40 points. Si la dernière carte posée est un +2 ou un +4, le joueur suivant pioche avant qu’on compte.',
    en: 'The round winner scores the cards left in the others’ hands: numbers at face value, Draw Two, Reverse and Skip 20 points, Wild and Wild Draw Four 50 points. The others score 0. Bonus cards in some editions are worth 40 points. If the last card played is a Draw Two or Wild Draw Four, the next player draws before the count.',
  },
  variants: {
    fr: 'Variante très jouée : chacun compte les cartes qui lui restent en main, et le premier à 500 points a perdu (réglez « Plus petit score gagne » avec l’objectif 500). Beaucoup de familles jouent aussi sans les points.',
    en: 'A popular variant: everyone counts the cards left in their own hand, and the first to 500 points loses (set “Lowest score wins” with a target of 500). Many families also play without points.',
  },
});
