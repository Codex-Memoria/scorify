import { defineGame } from '@/catalog/types';

export const lesCinqRois = defineGame({
  id: 'les-cinq-rois',
  name: { fr: 'Les Cinq Rois', en: 'Les Cinq Rois' },
  aliases: ['Les 5 rois', 'Five Crowns', '5 Crowns'],
  category: 'cards',
  box: { publisher: 'Gigamic', designers: ['Marsha J. Falco'], year: 1996, playMinutes: { min: 45, max: 45 }, minAge: 8 },
  rules: { winCondition: 'lowest', maxRounds: 11, maxPlayers: 7 },
  summary: {
    fr: 'Rami à cinq couleurs : la main grossit d’une carte à chaque donne (de 3 à 13 cartes) et la carte joker change. Onze donnes en tout.',
    en: 'Five-suit rummy: the hand grows by one card each deal (3 to 13 cards) and the wild card changes. Eleven deals in all.',
  },
  scoringHelp: {
    fr: 'Celui qui pose tout marque 0. Les autres comptent leurs cartes restantes : de 3 à 10 à leur valeur, valet 11, dame 12, roi 13, joker de la donne 20, joker 50.',
    en: 'Whoever lays everything scores 0. The others count their remaining cards: 3 to 10 at face value, jack 11, queen 12, king 13, the deal’s wild 20, joker 50.',
  },
  variants: {
    fr: 'Partie express : commencez à une donne plus avancée.',
    en: 'Express game: start at a later deal.',
  },
});
