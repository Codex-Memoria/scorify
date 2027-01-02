import { defineGame } from '@/catalog/types';

export const molkky = defineGame({
  id: 'molkky',
  name: { fr: 'Mölkky', en: 'Mölkky' },
  aliases: ['Quilles finlandaises', 'Molky', 'Molkki'],
  category: 'outdoor',
  box: { publisher: 'Tactic', year: 1996, minAge: 6 },
  rules: { targetScore: 50, minPlayers: 2, maxPlayers: 12, calculator: 'molkky' },
  summary: {
    fr: 'On lance un bâton de bois sur douze quilles numérotées, chacun son tour. Le premier à atteindre 50 points tout juste gagne.',
    en: 'A wooden stick is thrown at twelve numbered pins, each in turn. The first to reach exactly 50 points wins.',
  },
  scoringHelp: {
    fr: 'Une seule quille tombée vaut son numéro ; plusieurs valent leur nombre. Dépasser 50 fait retomber à 25. Trois lancers ratés de suite éliminent le joueur, qui retombe à 0. S’il ne reste qu’un joueur, il gagne avec 50 points.',
    en: 'A single pin down scores its number; several score how many fell. Going over 50 drops back to 25. Three missed throws in a row put the player out, back to 0. If only one player is left, they win with 50 points.',
  },
  variants: {
    fr: 'Certaines tables gardent en jeu le joueur aux trois ratés : il retombe seulement à 0. Le choix se fait dans l’éditeur du jeu.',
    en: 'Some tables keep the player with three misses in the game, only back to 0. The choice is made in the game editor.',
  },
  officialRules: 'https://ff-molkky.fr/regles/',
});
