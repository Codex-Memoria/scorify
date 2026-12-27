import { defineGame } from '@/catalog/types';

export const carcassonne = defineGame({
  id: 'carcassonne',
  name: { fr: 'Carcassonne', en: 'Carcassonne' },
  category: 'board',
  box: { designers: ['Klaus-Jürgen Wrede'], year: 2000, playMinutes: { min: 35, max: 35 } },
  rules: { maxPlayers: 5 },
  summary: {
    fr: 'On pose des tuiles pour former routes, villes et abbayes, et on y place ses partisans. Les points se marquent en cours de partie et à la fin, quand les tuiles sont épuisées.',
    en: 'Lay tiles to build roads, cities and monasteries, and place your followers on them. Points are scored during the game and at the end, when the tiles run out.',
  },
  scoringHelp: {
    fr: 'Route terminée : 1 point par tuile. Ville terminée : 2 par tuile et 2 par blason. Abbaye entourée : 9. En fin de partie, les éléments inachevés valent 1 par tuile (et par blason) ; chaque ville terminée rapporte 3 aux paysans qui dominent le pré.',
    en: 'Completed road: 1 point per tile. Completed city: 2 per tile and 2 per shield. Surrounded monastery: 9. At the end, unfinished features score 1 per tile (and per shield); each completed city gives 3 to the farmers controlling its field.',
  },
});
