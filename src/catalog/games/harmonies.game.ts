import { CRESCENDO_REMINDER, HARMONIES_REMINDER } from '@/catalog/scoring/harmonies.reminder';
import { defineGame } from '@/catalog/types';

export const harmonies = defineGame({
  id: 'harmonies',
  name: { fr: 'Harmonies', en: 'Harmonies' },
  category: 'board',
  unconfirmed: true,
  box: { publisher: 'Libellud', designers: ['Johan Benvenuto'], year: 2024, playMinutes: { min: 30, max: 30 }, minAge: 10 },
  rules: {
    finalScoring: true,
    minPlayers: 1,
    maxPlayers: 4,
    // The boxes the publisher's pad prints; the rules cap no player's cards, so one too many adds to a box.
    sheetLines: [{ id: 'trees' }, { id: 'mountains' }, { id: 'fields' }, { id: 'buildings' }, { id: 'water' }, { id: 'animals', boxes: 8 }],
  },
  expansions: [
    {
      name: { fr: 'Crescendo', en: 'Crescendo' },
      lines: [{ id: 'sanctuaries', boxes: 3 }, { id: 'whispers' }],
      scoringReminder: CRESCENDO_REMINDER,
    },
  ],
  scoringReminder: HARMONIES_REMINDER,
  summary: {
    fr: 'On façonne des paysages avec des jetons colorés pour y accueillir des animaux. La partie s’arrête quand la réserve est épuisée ou qu’un plateau est presque plein ; tout se compte à la fin.',
    en: 'Shape landscapes with coloured tokens to welcome animals. The game ends when the supply runs out or a board is almost full; everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Additionnez les points de vos paysages (arbres, montagnes, champs, bâtiments, eau, selon l’aide de jeu) et ceux de vos cartes animaux.',
    en: 'Add up your landscape points (trees, mountains, fields, buildings, water, as shown on the player aid) and your animal cards.',
  },
  variants: {
    fr: 'Avec l’extension Crescendo : chaque Sanctuaire terminé rapporte 3 points par jeton voisin d’une de ses deux couleurs ; chaque cube Murmure, 2 points seul sur sa case, 5 avec un cube animal.',
    en: 'With the Crescendo expansion: each completed Sanctuary scores 3 points per adjacent token of either of its two colours; each Whisper cube, 2 points alone on its space, 5 with an animal cube.',
  },
});
