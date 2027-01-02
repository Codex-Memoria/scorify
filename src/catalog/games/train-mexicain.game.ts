import { defineGame } from '@/catalog/types';

export const mexicanTrain = defineGame({
  id: 'train-mexicain',
  name: { fr: 'Train Mexicain', en: 'Mexican Train' },
  aliases: ['Domino mexicain'],
  category: 'board',
  box: { playMinutes: { min: 30, max: 60 }, minAge: 6, traditional: true },
  rules: { winCondition: 'lowest', maxRounds: 13, maxPlayers: 8 },
  summary: {
    fr: 'Dominos : chacun prolonge son train ou le train mexicain commun. Une manche s’arrête quand un joueur a posé tous ses dominos ; avec un jeu double-12, on joue 13 manches.',
    en: 'Dominoes: extend your own train or the shared Mexican train. A round stops when a player has laid all their dominoes; with a double-12 set, play 13 rounds.',
  },
  scoringHelp: {
    fr: 'À la fin de la manche, chacun compte les points de ses dominos restants. Le plus petit total à la fin des 13 manches gagne. La manche s’arrête aussi quand plus personne ne peut jouer.',
    en: 'At the end of the round, everyone adds up the pips on their remaining dominoes. The lowest total after 13 rounds wins. The round also ends when nobody can play.',
  },
  variants: {
    fr: 'Beaucoup comptent le double blanc 50 points au lieu de 0.',
    en: 'Many count the double blank as 50 points instead of 0.',
  },
});
