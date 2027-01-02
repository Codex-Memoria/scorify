import { defineGame } from '@/catalog/types';

export const qwirkle = defineGame({
  id: 'qwirkle',
  name: { fr: 'Qwirkle', en: 'Qwirkle' },
  aliases: ['Quirkle'],
  category: 'board',
  box: { publisher: 'Iello', designers: ['Susan McKinley Ross'], year: 2006, playMinutes: { min: 45, max: 45 }, minAge: 6 },
  rules: { maxPlayers: 4 },
  summary: {
    fr: 'On pose des tuiles en lignes d’une même couleur ou d’une même forme. La partie s’arrête quand un joueur a posé sa dernière tuile.',
    en: 'Place tiles in lines of one colour or one shape. The game ends when a player has placed their last tile.',
  },
  scoringHelp: {
    fr: 'Chaque ligne formée ou prolongée rapporte 1 point par tuile. Une ligne complète de six tuiles (un Qwirkle) vaut 12. Le premier à vider sa main marque 6 points de plus.',
    en: 'Each line made or extended scores 1 point per tile. A complete line of six (a Qwirkle) is worth 12. The first to empty their hand scores 6 more.',
  },
});
