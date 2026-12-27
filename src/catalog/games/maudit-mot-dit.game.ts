import { defineGame } from '@/catalog/types';

export const mauditMotDit = defineGame({
  id: 'maudit-mot-dit',
  name: { fr: 'Maudit Mot Dit', en: 'Maudit Mot Dit' },
  category: 'party',
  box: {
    publisher: 'Cocktail Games',
    designers: ['Laurent Prin', 'Nathalie Saunier', 'Rémi Saunier'],
    year: 2022,
    playMinutes: { min: 20, max: 40 },
    minAge: 12,
  },
  rules: { allowNegative: true, minPlayers: 3, maxPlayers: 6 },
  summary: {
    fr: 'On fait deviner un mot avec un nombre exact d’indices d’un seul mot. Chacun fait deviner deux fois.',
    en: 'Get a word guessed with an exact number of one-word clues. Everyone gives clues twice.',
  },
  scoringHelp: {
    fr: 'Trouvé pile au nombre d’indices annoncé : celui qui devine et celui qui fait deviner marquent chacun ce nombre. Trouvé plus tôt : seul celui qui devine marque. En fin de partie, Mauvais sort −1 et Malédiction −4.',
    en: 'Guessed at exactly the announced number of clues: the guesser and the clue giver each score that number. Guessed earlier: only the guesser scores. At the end, Bad luck −1 and Curse −4.',
  },
});
