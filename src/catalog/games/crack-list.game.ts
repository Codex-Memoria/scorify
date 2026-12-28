import { defineGame } from '@/catalog/types';

export const crackList = defineGame({
  id: 'crack-list',
  name: { fr: 'Crack List', en: 'Crack List' },
  category: 'party',
  box: { publisher: 'Yaqua Studio', designers: ['Pierre Faucon'], year: 2023, playMinutes: { min: 30, max: 30 }, minAge: 10 },
  rules: { maxPlayers: 8 },
  incomplete: true,
  summary: {
    fr: 'Petit bac en cartes : on pose une carte lettre en donnant un mot du thème en moins de 20 secondes. Le premier à vider sa main gagne la manche.',
    en: 'A card-based categories game: play a letter card while giving a word for the theme within 20 seconds. The first to empty their hand wins the round.',
  },
  scoringHelp: {
    fr: 'Le jeu ne compte pas de points : saisissez 1 point pour le gagnant de chaque manche.',
    en: 'The game has no points: enter 1 point for the winner of each round.',
  },
  variants: {
    fr: 'Les sources diffèrent sur la fin : 3 manches (le plus de manches gagnées) ou le premier à 3 manches gagnées.',
    en: 'Sources differ on the end: 3 rounds (most rounds won) or the first to win 3 rounds.',
  },
});
