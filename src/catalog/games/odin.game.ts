import { defineGame } from '@/catalog/types';

export const odin = defineGame({
  id: 'odin',
  name: { fr: 'Odin', en: 'Odin' },
  category: 'cards',
  box: { publisher: 'Helvetiq', designers: ['Gary Kim', 'Hope S. Hwang', 'Yohan Goh'], year: 2023, playMinutes: { min: 15, max: 15 }, minAge: 7 },
  rules: { winCondition: 'lowest', targetScore: 15, maxPlayers: 6 },
  summary: {
    fr: 'Jeu de défausse : on pose une valeur plus forte que celle de la table, puis on reprend une des cartes posées. La partie s’arrête à la fin de la manche où un joueur atteint 15.',
    en: 'A shedding game: play a higher value than the table, then take back one of the cards there. The game ends after the round in which a player reaches 15.',
  },
  scoringHelp: {
    fr: 'Celui qui vide sa main marque 0 ; les autres marquent 1 point par carte restante. Le plus petit total gagne.',
    en: 'Whoever empties their hand scores 0; the others score 1 point per card left. The lowest total wins.',
  },
  variants: {
    fr: 'L’objectif peut être 10, 20 ou plus, ou une seule manche.',
    en: 'The target can be 10, 20 or more, or a single round.',
  },
});
