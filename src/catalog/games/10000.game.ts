import { defineGame } from '@/catalog/types';

export const tenThousand = defineGame({
  id: '10000',
  name: { fr: '10 000', en: 'Farkle' },
  aliases: ['Dix mille', 'Ten Thousand', 'Diez mil', 'Diecimila', 'Dez mil', 'Tienduizend', 'Zilch'],
  category: 'dice',
  box: { traditional: true },
  rules: { targetScore: 10000, scoreStep: 50, quickButtons: true, maxPlayers: 8 },
  summary: {
    fr: 'Jeu de dés de stop ou encore : on met de côté les dés qui rapportent et on relance les autres, au risque de tout perdre. Quand un joueur atteint 10 000, les autres finissent le tour.',
    en: 'A push-your-luck dice game: set aside scoring dice and reroll the rest, at the risk of losing everything. When a player reaches 10,000, the others finish the round.',
  },
  scoringHelp: {
    fr: 'Chaque 1 vaut 100, chaque 5 vaut 50. Trois dés identiques valent 100 × leur valeur (trois 1 : 1 000). Un lancer sans aucun dé qui rapporte fait perdre les points du tour.',
    en: 'Each 1 is worth 100, each 5 is worth 50. Three of a kind are worth 100 × their value (three 1s: 1,000). A roll with no scoring die loses the turn’s points.',
  },
  variants: {
    fr: 'Beaucoup de tables ajoutent des combinaisons (suite, trois paires) ou exigent un minimum pour ouvrir.',
    en: 'Many tables add combinations (straight, three pairs) or require a minimum to open.',
  },
});
