import { defineGame } from '@/catalog/types';

// The rules end the game above 66 bull heads, and a target is met as soon as it is reached: hence 67.
export const sixQuiPrend = defineGame({
  id: '6-qui-prend',
  name: { fr: '6 qui prend !', en: 'Take 5' },
  aliases: ['Six qui prend', 'Take 6', 'Sechs nimmt'],
  category: 'cards',
  box: { publisher: 'Gigamic', designers: ['Wolfgang Kramer'], year: 1994, minAge: 10 },
  rules: { winCondition: 'lowest', targetScore: 67, maxPlayers: 10, rotatingDealer: true },
  summary: {
    fr: 'Tout le monde pose une carte en même temps ; elles se rangent sur quatre rangées. Qui pose la sixième carte d’une rangée la ramasse. La partie s’arrête quand quelqu’un dépasse 66 têtes de bœuf ; le plus petit total gagne.',
    en: 'Everyone plays a card at the same time; the cards line up in four rows. Whoever plays the sixth card of a row takes it. The game ends when someone goes over 66 bull heads; the lowest total wins.',
  },
  scoringHelp: {
    fr: 'Comptez les têtes de bœuf des cartes ramassées pendant la manche : c’est votre score de manche, à ajouter.',
    en: 'Count the bull heads on the cards you took during the round: that is your round score, to add up.',
  },
});
