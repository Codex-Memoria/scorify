import { defineGame } from '@/catalog/types';

export const loveLetter = defineGame({
  id: 'love-letter',
  name: { fr: 'Love Letter', en: 'Love Letter' },
  category: 'cards',
  box: { publisher: 'Z-Man Games', designers: ['Seiji Kanai'], year: 2012, playMinutes: { min: 20, max: 20 } },
  rules: { targetScore: 4, maxPlayers: 6, calculator: 'wins' },
  summary: {
    fr: 'Chacun n’a qu’une carte en main : on pioche, on en joue une, et on élimine ses rivaux. Le dernier en lice, ou celui qui a la carte la plus forte, gagne la manche.',
    en: 'Everyone holds a single card: draw, play one, and knock out your rivals. The last one standing, or the one with the highest card, wins the round.',
  },
  scoringHelp: {
    fr: 'Le gagnant de la manche reçoit un jeton de faveur (saisissez 1 point). Dans l’édition 2019, l’Espionne rapporte un jeton de plus au seul joueur qui l’a jouée ou défaussée.',
    en: 'The round winner gets a favour token (enter 1 point). In the 2019 edition, the Spy gives one more token to the only player who played or discarded it.',
  },
  variants: {
    fr: 'Jetons à réunir selon le nombre de joueurs : 6 à 2, 5 à 3, 4 à 4, 3 à 5 ou 6.',
    en: 'Tokens needed by player count: 6 with 2, 5 with 3, 4 with 4, 3 with 5 or 6.',
  },
});
