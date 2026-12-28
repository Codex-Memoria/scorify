import { defineGame } from '@/catalog/types';

export const milleBornes = defineGame({
  id: 'mille-bornes',
  name: { fr: '1000 Bornes', en: 'Mille Bornes' },
  category: 'cards',
  box: { publisher: 'Dujardin', designers: ['Edmond Dujardin'], year: 1954, playMinutes: { min: 20, max: 20 }, minAge: 6 },
  rules: { targetScore: 5000, scoreStep: 25, quickButtons: true, minPlayers: 2, maxPlayers: 8, calculator: 'milleBornes' },
  summary: {
    fr: 'Course automobile en cartes : on pose des bornes pour atteindre exactement 1000, on freine les adversaires (feu rouge, crevaison…) et on se protège avec les bottes. La partie se joue en plusieurs manches, jusqu’à 5 000 points.',
    en: 'A card road race: lay distance cards to reach exactly 1,000 km, slow the opponents down (stop, flat tyre…) and protect yourself with safeties. The game is played over several hands, up to 5,000 points.',
  },
  scoringHelp: {
    fr: 'À chaque manche : 1 point par borne, 100 par botte (+300 pour les quatre) et 300 par coup fourré. Le camp qui atteint 1000 bornes marque 400 de plus, +300 en action retardée (pioche épuisée), +300 en trajet sûr (sans carte 200) et +500 en shut-out (aucune borne chez les adversaires).',
    en: 'Each hand: 1 point per km, 100 per safety (+300 for all four) and 300 per coup fourré. The side that reaches 1,000 km scores 400 more, +300 for a delayed action (draw pile used up), +300 for a safe trip (no 200 km card) and +500 for a shutout (the opponents laid no distance).',
  },
  variants: {
    fr: 'À 4, on joue souvent en deux équipes de deux, et à 6 en trois équipes : activez « Jeu en équipes » dans les réglages du jeu.',
    en: 'With 4 players, people often play in two teams of two, and with 6 in three teams: turn on “Team game” in the game settings.',
  },
});
