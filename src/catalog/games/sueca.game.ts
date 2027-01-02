import { defineGame } from '@/catalog/types';

export const sueca = defineGame({
  id: 'sueca',
  name: { fr: 'Sueca', en: 'Sueca' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  rules: { targetScore: 4, minPlayers: 4, maxPlayers: 4, teamPlay: true, rotatingDealer: true },
  summary: {
    fr: 'Le jeu de cartes le plus joué au Portugal, à 40 cartes et en deux équipes de deux : il faut prendre plus de 60 des 120 points du paquet. La première équipe à 4 jeux gagne la partie.',
    en: 'Portugal’s most played card game, with 40 cards and two teams of two: take more than 60 of the 120 points in the deck. The first team to 4 games wins.',
  },
  scoringHelp: {
    fr: 'Comptez vos plis : as 11, sept 10, roi 4, valet 3, dame 2, les autres 0. L’équipe qui dépasse 60 marque 1 jeu, 2 à partir de 91 points, 4 si elle fait tous les plis. À 60 partout, personne ne marque, et la donne suivante vaut 1 jeu de plus.',
    en: 'Count your tricks: ace 11, seven 10, king 4, jack 3, queen 2, the others 0. The team above 60 scores 1 game, 2 from 91 points, 4 if it takes every trick. At 60 all, nobody scores, and the next deal is worth 1 more game.',
  },
});
