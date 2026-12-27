import { defineGame } from '@/catalog/types';

export const timesUp = defineGame({
  id: 'time-s-up',
  name: { fr: 'Time’s Up!', en: 'Time’s Up!' },
  category: 'party',
  box: { publisher: 'Repos Production', designers: ['Peter Sarrett'], year: 1999, playMinutes: { min: 45, max: 45 }, minAge: 12 },
  rules: { maxRounds: 3, minPlayers: 4, maxPlayers: 12, teamPlay: true },
  summary: {
    fr: 'Jeu d’équipes : on fait deviner des personnalités en trois manches, avec les mêmes cartes. Décrire librement, puis un seul mot, puis mimer.',
    en: 'A team game: get your team to guess famous names in three rounds with the same cards. Describe freely, then one word, then mime.',
  },
  scoringHelp: {
    fr: 'À chaque manche, chaque équipe marque 1 point par carte devinée.',
    en: 'Each round, each team scores 1 point per card guessed.',
  },
});
