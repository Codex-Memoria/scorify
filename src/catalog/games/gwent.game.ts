import { defineGame } from '@/catalog/types';

export const gwent = defineGame({
  id: 'gwent',
  name: { fr: 'Gwent', en: 'Gwent' },
  category: 'cards',
  box: { publisher: 'No Loading Games', designers: ['Rafal Jaki', 'Damien Monnier'], year: 2025, playMinutes: { min: 20, max: 20 }, minAge: 14 },
  rules: { targetScore: 2, minPlayers: 2, maxPlayers: 2, calculator: 'wins' },
  summary: {
    fr: 'Duel sur trois lignes avec une main de dix cartes pour toute la partie ; on passe pour arrêter la manche. Deux manches gagnent la partie.',
    en: 'A duel on three rows with one hand of ten cards for the whole game; pass to stop the round. Two rounds win the game.',
  },
  scoringHelp: {
    fr: 'La manche va à celui dont les cartes posées ont la plus forte somme de puissance : saisissez 1 point pour lui.',
    en: 'The round goes to the player whose cards on the table have the highest total strength: enter 1 point for them.',
  },
});
