import { defineGame } from '@/catalog/types';

export const cartographers = defineGame({
  id: 'cartographers',
  name: { fr: 'Cartographers', en: 'Cartographers' },
  category: 'board',
  box: { publisher: 'Intrafin Games', designers: ['Jordy Adan'], year: 2019, playMinutes: { min: 30, max: 45 }, minAge: 10 },
  rules: { maxRounds: 4, allowNegative: true, minPlayers: 1, maxPlayers: 12 },
  summary: {
    fr: 'On dessine une carte en quatre saisons ; chaque saison, deux objectifs rapportent des points.',
    en: 'Draw a map over four seasons; each season, two goals score points.',
  },
  scoringHelp: {
    fr: 'À la fin de chaque saison, marquez les deux objectifs de la saison, ajoutez vos pièces et retirez 1 par case vide à côté d’un monstre. Saisissez ce total comme tour de la saison.',
    en: 'At the end of each season, score its two goals, add your coins and subtract 1 per empty space next to a monster. Enter that total as the season’s round.',
  },
});
