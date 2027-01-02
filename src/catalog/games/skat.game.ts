import { defineGame } from '@/catalog/types';

export const skat = defineGame({
  id: 'skat',
  name: { fr: 'Skat', en: 'Skat' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  rules: { allowNegative: true, minPlayers: 3, maxPlayers: 4, rotatingDealer: true, calculator: 'skat' },
  summary: {
    fr: 'Le grand jeu de levées allemand, à 32 cartes : après les enchères, un joueur seul annonce son contrat contre les deux autres. On joue le nombre de donnes convenu ; le plus haut total gagne.',
    en: 'Germany’s great trick-taking game, with 32 cards: after the bidding, one player alone names a contract against the other two. Play the agreed number of deals; the highest total wins.',
  },
  scoringHelp: {
    fr: 'Seul le preneur marque. Valeur du contrat : carreau 9, cœur 10, pique 11, trèfle 12 ou grand 24, multiplié par le nombre d’honneurs, ou matadors (valets et atouts maîtres qui se suivent, présents ou absents) plus 1, et encore 1 pour chacun : jeu de la main, Schneider (30 points ou moins pour le perdant), capot (Schwarz) et leurs annonces. Null (ne faire aucun pli) : 23, de la main 35, ouvert 46, ouvert de la main 59. Contrat perdu : retirez le double.',
    en: 'Only the declarer scores. Contract value: diamonds 9, hearts 10, spades 11, clubs 12 or grand 24, times the number of tops, or matadors (the best trumps in a row, held or missing) plus 1, and 1 more for each of hand, Schneider (30 points or fewer for the losers), Schwarz (no trick for them) and their announcements. Null (taking no trick): 23, hand 35, open 46, open hand 59. Contract lost: twice the value is taken off.',
  },
  variants: {
    fr: 'À 4, le donneur ne joue pas la donne et marque 0. En tournoi, on joue 48 donnes à 4 et 36 à 3. Il n’y a pas d’objectif : fixez le nombre de donnes avant la partie, ou arrêtez quand vous voulez. Les variantes du jeu ajoutent le contre et les points de tournoi. Un Ramsch se saisit à la main.',
    en: 'With 4 players, the dealer sits the deal out and scores 0. Tournaments play 48 deals with 4 and 36 with 3. There is no target: set the number of deals before the game, or stop whenever you like. The game variants add doubling and the tournament points. Enter a Ramsch by hand.',
  },
});
