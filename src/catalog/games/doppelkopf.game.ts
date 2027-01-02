import { defineGame } from '@/catalog/types';

export const doppelkopf = defineGame({
  id: 'doppelkopf',
  name: { fr: 'Doppelkopf', en: 'Doppelkopf' },
  aliases: ['Doko'],
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  rules: { allowNegative: true, roundTotal: 0, minPlayers: 4, maxPlayers: 5, rotatingDealer: true, calculator: 'doppelkopf' },
  summary: {
    fr: 'Jeu de levées allemand à 48 cartes : les deux joueurs qui ont une dame de trèfle font équipe, et les autres ne le découvrent qu’en jouant. On joue le nombre de donnes convenu ; le plus haut total gagne.',
    en: 'A German trick-taking game with 48 cards: the two players holding a queen of clubs are partners, and the others only find out during play. Play the agreed number of deals; the highest total wins.',
  },
  scoringHelp: {
    fr: 'Les gagnants marquent la valeur de la donne, les perdants la même en négatif : le total fait toujours 0. Comptez 1 pour la partie, 1 de plus si l’équipe sans dame de trèfle gagne, 2 par annonce Re ou Contre (Kontra), 1 pour chaque seuil manqué par les perdants (90, 60, 30, aucun pli) et 1 par seuil annoncé. Les bonus (renard, Charlie, Doppelkopf) valent 1 chacun, sauf en solo. Seul contre trois, le soliste marque ou perd le triple.',
    en: 'The winners score the value of the deal, the losers the same as a negative: the total is always 0. Count 1 for the game, 1 more if the team without the queens of clubs wins, 2 for each Re or Contra (Kontra) announced, 1 for each threshold the losers miss (90, 60, 30, no trick) and 1 for each threshold announced. Bonuses (fox, Charlie, Doppelkopf) are worth 1 each, except in a solo. Alone against three, the soloist wins or loses three times the value.',
  },
  variants: {
    fr: 'À 5, le donneur ne joue pas la donne et marque 0. En tournoi, on joue 24 donnes, dont un solo obligatoire par joueur. Beaucoup de tables ont leurs propres règles : mettez-vous d’accord avant de commencer. Les variantes du jeu ajoutent les donnes Bock, comptées double.',
    en: 'With 5 players, the dealer sits the deal out and scores 0. Tournaments play 24 deals, with one compulsory solo per player. Many tables have their own rules: agree on them before you start. The game variants add Bock deals, counted twice.',
  },
});
