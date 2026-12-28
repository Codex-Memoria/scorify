import { CASCADIA_REMINDER } from '@/catalog/scoring/cascadia.reminder';
import { defineGame } from '@/catalog/types';

export const cascadia = defineGame({
  id: 'cascadia',
  name: { fr: 'Cascadia', en: 'Cascadia' },
  category: 'board',
  unconfirmed: true,
  box: { publisher: 'Flatout Games', designers: ['Randy Flynn'], year: 2021, playMinutes: { min: 30, max: 45 }, minAge: 10 },
  rules: {
    finalScoring: true,
    minPlayers: 1,
    maxPlayers: 4,
    // A habitat's size, then its bonus, as the publisher's pad splits them.
    sheetLines: [
      { id: 'bears' },
      { id: 'elk' },
      { id: 'salmon' },
      { id: 'hawks' },
      { id: 'foxes' },
      { id: 'mountains', boxes: 2 },
      { id: 'forests', boxes: 2 },
      { id: 'prairies', boxes: 2 },
      { id: 'wetlands', boxes: 2 },
      { id: 'rivers', boxes: 2 },
      { id: 'natureTokens' },
    ],
  },
  scoringReminder: CASCADIA_REMINDER,
  summary: {
    fr: 'On compose un paysage avec des tuiles et on y installe des animaux selon des motifs. Chaque joueur joue vingt tours, puis tout se compte.',
    en: 'Build a landscape out of tiles and settle wildlife on it in patterns. Each player takes twenty turns, then everything is counted.',
  },
  scoringHelp: {
    fr: 'Additionnez : un score par animal (ours, wapitis, saumons, buses, renards) selon sa carte, le plus grand ensemble de chaque paysage avec les bonus de majorité, et 1 par jeton nature restant.',
    en: 'Add up: a score for each animal (bear, elk, salmon, hawk, fox) from its card, the largest area of each habitat with the majority bonuses, and 1 per nature token left.',
  },
});
