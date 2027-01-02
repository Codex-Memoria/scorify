import { defineGame } from '@/catalog/types';

export const aventuriersDuRail = defineGame({
  id: 'aventuriers-du-rail',
  name: { fr: 'Les Aventuriers du Rail', en: 'Ticket to Ride' },
  aliases: ['Aventurier du rail'],
  category: 'board',
  box: { publisher: 'Days of Wonder', designers: ['Alan R. Moon'], year: 2004, playMinutes: { min: 60, max: 60 }, minAge: 8 },
  rules: { allowNegative: true, maxPlayers: 5 },
  summary: {
    fr: 'On prend des wagons pour relier des villes et réaliser ses billets destination. La partie s’arrête quand un joueur n’a presque plus de wagons.',
    en: 'Take train cards to link cities and complete your destination tickets. The game ends when a player is almost out of trains.',
  },
  scoringHelp: {
    fr: 'Chaque route vaut selon sa longueur : 1, 2, 4, 7, 10 ou 15 points pour 1 à 6 wagons. En fin de partie, un billet réalisé ajoute sa valeur, un billet raté la retire. Le plus long chemin continu rapporte 10.',
    en: 'Each route scores by length: 1, 2, 4, 7, 10 or 15 points for 1 to 6 trains. At the end, a completed ticket adds its value, a failed one subtracts it. The longest continuous path scores 10.',
  },
  tieBreak: {
    fr: 'En cas d’égalité, celui qui a réalisé le plus de billets gagne, puis celui qui a le chemin le plus long ; sinon, la victoire est partagée.',
    en: 'On a tie, whoever completed the most tickets wins, then whoever holds the longest path; if still tied, they share the victory.',
  },
});
