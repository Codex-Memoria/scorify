import { defineGame } from '@/catalog/types';

export const mito = defineGame({
  id: 'mito',
  name: { fr: 'Mito', en: 'Mito' },
  aliases: ['Mogel Motte', 'Cheating Moth'],
  category: 'cards',
  box: { publisher: 'Gigamic', designers: ['Emely Brand', 'Lukas Brand'], year: 2012, playMinutes: { min: 20, max: 40 }, minAge: 7 },
  rules: { winCondition: 'lowest', minPlayers: 3, maxPlayers: 5 },
  summary: {
    fr: 'Jeu de défausse où la triche est permise, sous l’œil du Gardien. On joue autant de manches que de joueurs.',
    en: 'A shedding game where cheating is allowed, under the Guardian’s eye. Play as many rounds as there are players.',
  },
  scoringHelp: {
    fr: 'Quand un joueur vide sa main, les autres comptent leurs cartes : 1 point par carte grise, 5 par carte action, 10 par Mito. Le plus petit total gagne.',
    en: 'When a player empties their hand, the others count their cards: 1 point per grey card, 5 per action card, 10 per Mito. The lowest total wins.',
  },
});
