import { defineGame } from '@/catalog/types';

export const moustache = defineGame({
  id: 'moustache',
  name: { fr: 'Moustache', en: 'Moustache' },
  category: 'cards',
  box: {
    publisher: 'Lumberjacks Studio',
    designers: ['Alexandre Aguilar', 'Jules Messaud'],
    year: 2025,
    playMinutes: { min: 15, max: 30 },
    minAge: 10,
  },
  rules: { maxRounds: 4, minPlayers: 3, maxPlayers: 6 },
  summary: {
    fr: 'Jeu de plis en équipes tirées au sort à chaque manche ; une règle s’ajoute à chaque manche. Quatre manches, un vainqueur individuel.',
    en: 'A trick-taking game in teams redrawn each round; a new rule is added every round. Four rounds, one individual winner.',
  },
  scoringHelp: {
    fr: 'L’équipe qui a le plus d’étoiles gagne la manche, et chacun de ses membres pioche un jeton Coupe : saisissez la valeur du jeton. La plus haute somme après 4 manches gagne.',
    en: 'The team with the most stars wins the round and each of its members draws a Cup token: enter the token’s value. The highest total after 4 rounds wins.',
  },
});
