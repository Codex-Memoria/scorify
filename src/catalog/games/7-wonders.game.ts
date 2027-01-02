import { SEVEN_WONDERS_REMINDER } from '@/catalog/scoring/7-wonders.reminder';
import { defineGame } from '@/catalog/types';

export const sevenWonders = defineGame({
  id: '7-wonders',
  name: { fr: '7 Wonders', en: '7 Wonders' },
  aliases: ['Sept merveilles', 'Seven Wonders'],
  category: 'board',
  box: { publisher: 'Repos Production', designers: ['Antoine Bauza'], year: 2010, playMinutes: { min: 30, max: 30 }, minAge: 10 },
  rules: {
    finalScoring: true,
    allowNegative: true,
    minPlayers: 3,
    maxPlayers: 7,
    sheetLines: [
      { id: 'wonder' },
      { id: 'treasury' },
      { id: 'military' },
      { id: 'civic' },
      { id: 'commercial' },
      { id: 'science' },
      { id: 'guilds' },
    ],
  },
  scoringReminder: SEVEN_WONDERS_REMINDER,
  summary: {
    fr: 'On développe sa civilisation sur trois âges en choisissant des cartes. Tout se compte à la fin de la partie.',
    en: 'Develop your civilisation over three ages by drafting cards. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Additionnez sept catégories : merveille, trésor (1 point pour 3 pièces), militaire (jetons), bâtiments civils (bleus), commerciaux (jaunes), science (verts : chaque symbole au carré par type, plus 7 par série des trois symboles) et guildes (violettes).',
    en: 'Add up seven categories: wonder, treasury (1 point per 3 coins), military (tokens), civic (blue), commercial (yellow), science (green: each symbol type squared, plus 7 per set of three different symbols) and guilds (purple).',
  },
});
