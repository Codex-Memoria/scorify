import { defineGame } from '@/catalog/types';

// Negative round totals: drawing costs points and a blocked game takes the tiles left in hand off.
export const triominos = defineGame({
  id: 'triominos',
  name: { fr: 'Triominos', en: 'Triominos' },
  category: 'board',
  box: { publisher: 'Goliath', designers: ['Allan Cowan'], year: 1965, minAge: 6 },
  rules: { targetScore: 400, allowNegative: true, maxPlayers: 4 },
  summary: {
    fr: 'Des dominos en triangle : on pose ses tuiles en faisant correspondre les chiffres des côtés communs. À 2 joueurs, chacun prend 9 tuiles ; à 3 ou 4, 7 tuiles. On joue souvent plusieurs manches, jusqu’à 400 points.',
    en: 'Triangular dominoes: lay your tiles so that the numbers on shared sides match. With 2 players everyone takes 9 tiles, with 3 or 4 players 7 tiles. People often play several rounds, up to 400 points.',
  },
  scoringHelp: {
    fr: 'Chaque tuile posée rapporte la somme de ses trois chiffres ; pont +40, hexagone +50, double hexagone +60, triple hexagone +70. Chaque tuile piochée coûte 5 points, et 10 de plus si l’on ne peut toujours pas jouer après 3 pioches ; pioche vide, on passe sans pénalité. Qui vide son chevalet marque 25 points plus les chiffres restés chez les autres ; si la partie est bloquée, chacun retire les chiffres de ses tuiles. Notez le total de chacun à la fin de la manche.',
    en: 'Each tile laid scores the sum of its three numbers; bridge +40, hexagon +50, double hexagon +60, triple hexagon +70. Each tile drawn costs 5 points, and 10 more if you still cannot play after 3 draws; with the pool empty, you pass at no cost. Whoever empties their rack scores 25 plus the numbers left on the others’ racks; in a blocked game, everyone takes off the numbers on their own tiles. Note everyone’s total at the end of the round.',
  },
  variants: {
    fr: 'La première tuile et certains bonus changent selon les éditions (Classic, Deluxe, familiale). Sans score cible, une seule manche désigne le gagnant.',
    en: 'The first tile and some bonuses change between editions (Classic, Deluxe, family). Without a target score, a single round decides the winner.',
  },
});
