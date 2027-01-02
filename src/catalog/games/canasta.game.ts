import { defineGame } from '@/catalog/types';

export const canasta = defineGame({
  id: 'canasta',
  name: { fr: 'Canasta', en: 'Canasta' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  rules: { targetScore: 5000, allowNegative: true, scoreStep: 5, quickButtons: true, teamPlay: true, rotatingDealer: true },
  summary: {
    fr: 'Jeu de combinaisons en équipes, avec deux jeux de cartes et quatre jokers : on pose des cartes de même valeur, et sept réunies font une canasta. Il en faut au moins une pour finir la manche. La partie s’arrête quand une équipe atteint 5 000 points ; le plus haut total gagne.',
    en: 'A team melding game with two decks and four jokers: lay cards of the same rank, and seven together make a canasta. You need at least one to go out. The game ends when a team reaches 5,000 points; the highest total wins.',
  },
  scoringHelp: {
    fr: 'Ajoutez les cartes posées et retirez celles restées en main : joker 50, as et deux 20, du 8 au roi 10, les autres 5. Puis +500 par canasta pure, +300 par canasta avec un joker ou un deux, +100 pour qui finit la manche (+200 s’il pose toute sa main d’un coup) et +100 par trois rouge (800 pour les quatre). Une équipe qui n’a rien posé retire ses trois rouges.',
    en: 'Add the cards laid down and take off those left in hand: joker 50, ace and two 20, eight to king 10, the others 5. Then +500 for each natural canasta, +300 for each canasta with a joker or a two, +100 for going out (+200 when the whole hand is laid at once) and +100 for each red three (800 for all four). A team that has laid nothing takes its red threes off.',
  },
  variants: {
    fr: 'À 2 ou 3, chacun joue pour soi : désactivez « Jeu en équipes » dans les réglages du jeu. La première pose doit valoir au moins 50 points, 90 à partir de 1 500 points au total et 120 à partir de 3 000. Une équipe au total négatif peut poser dès 15 points. La canasta moderne américaine compte autrement et se joue en 8 500 points.',
    en: 'With 2 or 3 players, everyone plays for themselves: turn off “Team game” in the game settings. The first meld must be worth at least 50 points, 90 from a total of 1,500 and 120 from 3,000. A team with a negative total needs only 15. Modern American canasta counts differently and plays to 8,500 points.',
  },
});
