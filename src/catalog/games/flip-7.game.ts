import { defineGame } from '@/catalog/types';

export const flip7 = defineGame({
  id: 'flip-7',
  name: { fr: 'Flip 7', en: 'Flip 7' },
  category: 'cards',
  box: { publisher: 'Catch Up Games', designers: ['Eric Olsen'], year: 2025, playMinutes: { min: 20, max: 30 }, minAge: 8 },
  rules: { targetScore: 200, minPlayers: 3, maxPlayers: 10, rotatingDealer: true },
  summary: {
    fr: 'Jeu de stop ou encore : on retourne des cartes une à une, mais un doublon fait tout perdre. La partie s’arrête à la fin de la manche où quelqu’un atteint 200 points.',
    en: 'A push-your-luck game: flip cards one by one, but a duplicate loses everything. The game ends after the round where someone reaches 200 points.',
  },
  scoringHelp: {
    fr: 'Additionnez vos cartes nombres, doublez si vous avez le ×2, puis ajoutez les modificateurs (+2 à +10). Sept nombres différents : +15 points. Un doublon : 0 pour la manche.',
    en: 'Add up your number cards, double them if you hold the ×2, then add the modifiers (+2 to +10). Seven different numbers: +15 points. A duplicate: 0 for the round.',
  },
});
