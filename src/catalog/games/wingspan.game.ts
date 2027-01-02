import { WINGSPAN_REMINDER } from '@/catalog/scoring/wingspan.reminder';
import { defineGame } from '@/catalog/types';

export const wingspan = defineGame({
  id: 'wingspan',
  name: { fr: 'Wingspan', en: 'Wingspan' },
  aliases: ['À tire-d’aile'],
  category: 'board',
  unconfirmed: true,
  box: { publisher: 'Matagot', designers: ['Elizabeth Hargrave'], year: 2019, playMinutes: { min: 40, max: 70 }, minAge: 10 },
  rules: {
    finalScoring: true,
    minPlayers: 1,
    maxPlayers: 5,
    sheetLines: [{ id: 'birds' }, { id: 'bonusCards' }, { id: 'roundGoals' }, { id: 'eggs' }, { id: 'cachedFood' }, { id: 'tuckedCards' }],
  },
  scoringReminder: WINGSPAN_REMINDER,
  summary: {
    fr: 'On attire des oiseaux dans ses réserves naturelles et on combine leurs pouvoirs sur quatre manches. Tout se compte à la fin.',
    en: 'Attract birds to your wildlife preserves and combine their powers over four rounds. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Additionnez : points des oiseaux, cartes bonus, objectifs de fin de manche, 1 par œuf, 1 par nourriture en réserve sur les cartes, 1 par carte glissée sous un oiseau.',
    en: 'Add up: bird points, bonus cards, end-of-round goals, 1 per egg, 1 per food cached on cards, 1 per card tucked under a bird.',
  },
});
