import { KINGDOMINO_REMINDER } from '@/catalog/scoring/kingdomino.reminder';
import { defineGame } from '@/catalog/types';

export const kingdomino = defineGame({
  id: 'kingdomino',
  name: { fr: 'Kingdomino', en: 'Kingdomino' },
  category: 'board',
  box: { publisher: 'Blue Orange', designers: ['Bruno Cathala'], year: 2016, playMinutes: { min: 20, max: 20 }, minAge: 8 },
  rules: {
    finalScoring: true,
    maxPlayers: 4,
    sheetLines: [
      { id: 'wheatFields' },
      { id: 'woods' },
      { id: 'lakes' },
      { id: 'meadows' },
      { id: 'swamps' },
      { id: 'mines' },
      { id: 'centredCastle' },
      { id: 'fullKingdom' },
    ],
  },
  scoringReminder: KINGDOMINO_REMINDER,
  summary: {
    fr: 'On bâtit un royaume de 5 × 5 cases avec des dominos. Tout se compte à la fin de la partie.',
    en: 'Build a 5 × 5 kingdom with dominoes. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Pour chaque domaine (cases reliées d’un même terrain), multipliez le nombre de cases par le nombre de couronnes ; un domaine sans couronne vaut 0. Additionnez tous vos domaines.',
    en: 'For each domain (connected squares of one terrain), multiply its number of squares by its number of crowns; a domain without crowns is worth 0. Add up all your domains.',
  },
  variants: {
    fr: 'Règles avancées : +10 si le château est au centre, +5 si le royaume est complet.',
    en: 'Advanced rules: +10 if the castle is in the centre, +5 if the kingdom is complete.',
  },
});
