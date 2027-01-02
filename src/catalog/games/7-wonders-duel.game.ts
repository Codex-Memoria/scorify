import { AGORA_REMINDER, PANTHEON_REMINDER, SEVEN_WONDERS_DUEL_REMINDER } from '@/catalog/scoring/7-wonders-duel.reminder';
import { defineGame } from '@/catalog/types';

export const sevenWondersDuel = defineGame({
  id: '7-wonders-duel',
  name: { fr: '7 Wonders Duel', en: '7 Wonders Duel' },
  aliases: ['Sept merveilles duel', 'Seven Wonders Duel'],
  category: 'board',
  box: { publisher: 'Repos Production', designers: ['Antoine Bauza', 'Bruno Cathala'], year: 2015, playMinutes: { min: 30, max: 30 }, minAge: 10 },
  rules: {
    finalScoring: true,
    minPlayers: 2,
    maxPlayers: 2,
    sheetLines: [
      { id: 'civic' },
      { id: 'science' },
      { id: 'commercial' },
      { id: 'guilds' },
      { id: 'wonders' },
      { id: 'progressTokens' },
      { id: 'coins' },
      { id: 'military' },
    ],
  },
  expansions: [
    {
      name: { fr: 'Panthéon', en: 'Pantheon' },
      lines: [{ id: 'grandTemples' }, { id: 'divinities' }],
      replaces: [{ id: 'guilds' }],
      scoringReminder: PANTHEON_REMINDER,
    },
    { name: { fr: 'Agora', en: 'Agora' }, lines: [{ id: 'senate' }], scoringReminder: AGORA_REMINDER },
  ],
  scoringReminder: SEVEN_WONDERS_DUEL_REMINDER,
  summary: {
    fr: '7 Wonders à deux : on prend des cartes dans une structure sur trois âges. On peut gagner tout de suite par suprématie militaire ou scientifique ; sinon, on compte les points à la fin.',
    en: '7 Wonders for two: take cards from a layout over three ages. You can win at once by military or scientific supremacy; otherwise, count points at the end.',
  },
  scoringHelp: {
    fr: 'Additionnez : bâtiments civils (bleus), scientifiques (verts), commerciaux (jaunes), guildes, merveilles, jetons progrès, 1 point par lot de 3 pièces et les points de la piste militaire.',
    en: 'Add up: civic (blue), scientific (green) and commercial (yellow) buildings, guilds, wonders, progress tokens, 1 point per 3 coins and the military track points.',
  },
  variants: {
    fr: 'Une victoire militaire ou scientifique met fin à la partie aussitôt : notez-la en terminant la partie. Avec l’extension Panthéon : les Grands Temples remplacent les guildes et rapportent 5, 12 ou 21 points pour 1, 2 ou 3 temples ; Aphrodite vaut 9 points, Astarté 1 par pièce restée sur sa carte. Avec l’extension Agora : chaque Chambre du Sénat que vous contrôlez vaut 1 à 3 points ; contrôler les six fait gagner aussitôt.',
    en: 'A military or scientific victory ends the game at once: record it by finishing the game. With the Pantheon expansion: Grand Temples replace the guilds and score 5, 12 or 21 points for 1, 2 or 3 temples; Aphrodite is worth 9 points, Astarte 1 per coin left on her card. With the Agora expansion: each Senate Chamber you control is worth 1 to 3 points; controlling all six wins at once.',
  },
});
