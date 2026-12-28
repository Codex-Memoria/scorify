import { EVERDELL_REMINDER } from '@/catalog/scoring/everdell.reminder';
import { defineGame } from '@/catalog/types';

export const everdell = defineGame({
  id: 'everdell',
  name: { fr: 'Everdell', en: 'Everdell' },
  category: 'board',
  unconfirmed: true,
  box: { publisher: 'Starling Games', designers: ['James A. Wilson'], year: 2018, playMinutes: { min: 40, max: 80 } },
  rules: {
    finalScoring: true,
    minPlayers: 1,
    maxPlayers: 4,
    sheetLines: [{ id: 'cards' }, { id: 'pointTokens' }, { id: 'prosperity' }, { id: 'journey' }, { id: 'events' }],
  },
  scoringReminder: EVERDELL_REMINDER,
  summary: {
    fr: 'On bâtit une ville de petits animaux de la forêt en plaçant des ouvriers et en jouant des cartes, saison après saison. Tout se compte à la fin.',
    en: 'Build a city of woodland critters by placing workers and playing cards, season after season. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Additionnez : la valeur des cartes de votre ville, vos jetons point, les bonus des cartes prospérité, le voyage et les événements réalisés.',
    en: 'Add up: the value of the cards in your city, your point tokens, the bonuses of your prosperity cards, the journey and the events you achieved.',
  },
});
