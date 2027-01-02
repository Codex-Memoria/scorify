import { defineGame } from '@/catalog/types';

export const chinchon = defineGame({
  id: 'chinchon',
  name: { fr: 'Chinchón', en: 'Chinchón' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  // The rules ask for more than 100.
  rules: { winCondition: 'lowest', targetScore: 101, allowNegative: true, maxPlayers: 8, rotatingDealer: true },
  summary: {
    fr: 'Jeu de cartes espagnol : on échange ses sept cartes une à une pour former des brelans, des carrés et des suites, puis on ferme dès qu’il reste peu de points en main. La partie s’arrête quand quelqu’un dépasse 100 points ; le plus petit total gagne.',
    en: 'A Spanish card game: swap your seven cards one by one to form sets and runs, then close once few points are left in your hand. The game ends when someone goes over 100 points; the lowest total wins.',
  },
  scoringHelp: {
    fr: 'Chacun marque la valeur des cartes qu’il n’a pas combinées ; dans un jeu espagnol de 40 cartes, le valet vaut 8, le cavalier 9 et le roi 10. Qui ferme avec ses sept cartes combinées retire 10 points : saisissez −10. Sauf dans ce cas, les autres peuvent compléter les combinaisons de celui qui ferme avec leurs cartes restantes avant de compter.',
    en: 'Everyone scores the value of the cards they have not combined; in a 40-card Spanish deck, the jack is worth 8, the knight 9 and the king 10. Whoever closes with all seven cards combined takes off 10 points: enter −10. Except then, the others may add their leftover cards to the closer’s melds before counting.',
  },
  variants: {
    fr: 'À beaucoup de tables, un chinchón, sept cartes qui se suivent dans la même couleur, gagne la partie tout de suite, quel que soit le total. Souvent aussi, qui dépasse 100 est éliminé et les autres continuent : retirez alors l’objectif et terminez la partie vous-même.',
    en: 'At many tables a chinchón, seven cards in a row in one suit, wins the game at once, whatever the totals. Often, too, a player over 100 is out and the others go on: remove the target then, and end the game yourself.',
  },
});
