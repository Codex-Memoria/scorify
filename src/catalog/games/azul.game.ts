import { defineGame } from '@/catalog/types';

export const azul = defineGame({
  id: 'azul',
  name: { fr: 'Azul', en: 'Azul' },
  category: 'board',
  box: { publisher: 'Next Move Games (Plan B Games)', designers: ['Michael Kiesling'], year: 2017, playMinutes: { min: 30, max: 45 }, minAge: 8 },
  rules: { allowNegative: true, floorAtZero: true, maxPlayers: 4 },
  summary: {
    fr: 'On pioche des carreaux pour décorer son mur. Chaque carreau posé rapporte selon ses voisins. La partie s’arrête à la fin de la manche où un joueur complète une ligne.',
    en: 'Draft tiles to decorate your wall. Each tile placed scores by its neighbours. The game ends after the round in which a player completes a row.',
  },
  scoringHelp: {
    fr: 'Un carreau isolé vaut 1 ; sinon, comptez les carreaux reliés en ligne et en colonne. Les carreaux tombés au sol coûtent −1, −1, −2, −2, −2, −3, −3, sans que le total passe sous 0. En fin de partie : 2 par ligne, 7 par colonne, 10 par couleur complète.',
    en: 'A lone tile is worth 1; otherwise, count the connected tiles in its row and column. Tiles on the floor cost −1, −1, −2, −2, −2, −3, −3, though the total never drops below 0. At the end: 2 per row, 7 per column, 10 per complete colour.',
  },
  tieBreak: {
    fr: 'En cas d’égalité, celui qui a complété le plus de lignes de son mur gagne ; sinon, la victoire est partagée.',
    en: 'On a tie, whoever completed the most rows of their wall wins; if still tied, they share the victory.',
  },
});
