import { defineGame } from '@/catalog/types';

export const ligretto = defineGame({
  id: 'ligretto',
  name: { fr: 'Ligretto', en: 'Ligretto' },
  category: 'cards',
  box: { publisher: 'Schmidt Spiele', designers: ['Reiner Stockhausen'], year: 1988, playMinutes: { min: 10, max: 15 }, minAge: 8 },
  rules: { allowNegative: true, maxPlayers: 12 },
  summary: {
    fr: 'Jeu de rapidité : tout le monde pose en même temps ses cartes au centre, en suites de couleur. La manche s’arrête quand un joueur a vidé sa pile Ligretto.',
    en: 'A speed game: everyone plays cards to the centre at once, in colour runs. The round stops when a player has emptied their Ligretto pile.',
  },
  scoringHelp: {
    fr: 'Chaque carte posée au centre rapporte 1 point ; chaque carte restée dans votre pile Ligretto en coûte 2.',
    en: 'Each card you played to the centre scores 1 point; each card left in your Ligretto pile costs 2.',
  },
});
