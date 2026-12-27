import { defineGame } from '@/catalog/types';

export const papayoo = defineGame({
  id: 'papayoo',
  name: { fr: 'Papayoo', en: 'Papayoo' },
  category: 'cards',
  box: { publisher: 'Gigamic', designers: ['GB Team'], year: 2010, playMinutes: { min: 20, max: 40 }, minAge: 7 },
  rules: { winCondition: 'lowest', minPlayers: 3, maxPlayers: 8, roundTotal: 250, rotatingDealer: true },
  summary: {
    fr: 'Jeu de levées où l’on évite de ramasser des points. Une couleur spéciale, les Payoo, compte des points, et un 7 tiré au sort vaut très cher. Le plus petit total gagne. Le nombre de manches se décide avant de commencer.',
    en: 'A trick-taking game where you avoid taking points. A special suit, the Payoo, is worth points, and a 7 drawn at random costs a lot. The lowest total wins. The number of rounds is agreed before starting.',
  },
  scoringHelp: {
    fr: 'Chaque Payoo ramassé vaut sa valeur (1 à 20). Le 7 de la couleur tirée pour la manche (le Papayoo) vaut 40 points. Une manche distribue 250 points en tout. Si le total d’une manche ne fait pas 250, il y a une erreur de comptage.',
    en: 'Each Payoo taken is worth its value (1 to 20). The 7 of the suit drawn for the round (the Papayoo) is worth 40 points. A round gives out 250 points in total. If a round does not add up to 250, there is a counting mistake.',
  },
  variants: {
    fr: 'Une partie de 4 manches dure environ 30 minutes : réglez le nombre de manches au lancement de la partie. À 7 ou 8 joueurs, on retire les quatre cartes « 1 » avant de distribuer.',
    en: 'A game of 4 rounds takes about 30 minutes: set the number of rounds when starting the game. With 7 or 8 players, remove the four “1” cards before dealing.',
  },
});
