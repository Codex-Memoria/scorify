import { defineGame } from '@/catalog/types';

export const burraco = defineGame({
  id: 'burraco',
  name: { fr: 'Burraco', en: 'Burraco' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  // The rules ask for more than 2,000, and every card and bonus counts in fives.
  rules: { targetScore: 2005, allowNegative: true, scoreStep: 5, quickButtons: true, maxPlayers: 4, teamPlay: true, rotatingDealer: true },
  summary: {
    fr: 'Cousin italien de la canasta : on pose en équipes des cartes de même valeur et des suites, et une combinaison d’au moins sept cartes est un burraco. Qui vide sa main prend un pozzetto, une deuxième main de onze cartes. La partie s’arrête quand une équipe dépasse 2 000 points ; le plus haut total gagne.',
    en: 'An Italian cousin of canasta: in teams, lay cards of the same rank and runs; a meld of at least seven cards is a burraco. Whoever empties their hand takes a pozzetto, a second hand of eleven cards. The game ends when a team goes over 2,000 points; the highest total wins.',
  },
  scoringHelp: {
    fr: 'Ajoutez les cartes posées et retirez celles restées en main : joker 30, deux 20, as 15, du 8 au roi 10, du 3 au 7 5. Puis +200 par burraco pur, +100 par burraco où un joker ou un deux remplace une carte, +100 pour l’équipe qui ferme, −100 pour celle qui n’a pas pris son pozzetto. Une manche peut donc être négative.',
    en: 'Add the cards laid down and take off those left in hand: joker 30, two 20, ace 15, eight to king 10, three to seven 5. Then +200 for each clean burraco, +100 for each burraco where a joker or a two stands for a card, +100 for the team that goes out, −100 for a team that has not taken its pozzetto. A round can therefore be negative.',
  },
  variants: {
    fr: 'Certaines tables comptent 150 points un burraco semi-pur, soit sept cartes naturelles et un joker en plus. À 2, le décompte est le même.',
    en: 'Some tables count 150 points for a semi-clean burraco, seven natural cards plus a wild card. With 2 players, the count is the same.',
  },
});
