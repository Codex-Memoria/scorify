import { defineGame } from '@/catalog/types';

export const tarot = defineGame({
  id: 'tarot',
  name: { fr: 'Tarot', en: 'French Tarot' },
  category: 'cards',
  box: { traditional: true },
  rules: { allowNegative: true, minPlayers: 3, maxPlayers: 5, roundTotal: 0, rotatingDealer: true, calculator: 'tarot' },
  summary: {
    fr: 'Jeu de levées à 78 cartes. À chaque donne, un preneur annonce un contrat et joue contre les autres ; il doit réaliser un nombre de points qui dépend de ses bouts. La partie se joue en un nombre de donnes convenu.',
    en: 'A trick-taking game with 78 cards. Each deal, a taker bids a contract and plays against the others; they need a number of points that depends on how many oudlers they hold. Play an agreed number of deals.',
  },
  scoringHelp: {
    fr: 'Points à faire selon les bouts : 56 (aucun), 51 (1), 41 (2), 36 (3). Score du contrat = (25 + écart) × multiplicateur : petite ×1, garde ×2, garde sans ×4, garde contre ×6. Ajoutez le petit au bout (10 × multiplicateur) et les poignées (20, 30 ou 40). Chaque défenseur paie ce score au preneur, ou le reçoit si le contrat chute : la somme des scores d’une donne fait toujours 0. Chelem : +400 annoncé et réussi, +200 non annoncé, −200 annoncé et chuté ; si la défense fait tous les plis, chaque défenseur reçoit 200 de plus. Un demi-point va toujours au camp gagnant.',
    en: 'Points needed by oudlers: 56 (none), 51 (1), 41 (2), 36 (3). Contract score = (25 + difference) × multiplier: petite ×1, garde ×2, garde sans ×4, garde contre ×6. Add the petit au bout (10 × multiplier) and handfuls (20, 30 or 40). Each defender pays this score to the taker, or receives it if the contract fails: the scores of a deal always add up to 0. Slam: +400 announced and made, +200 unannounced, −200 announced and failed; if the defence takes every trick, each defender gets 200 more. A half point always goes to the winning side.',
  },
  variants: {
    fr: 'À 5, le preneur appelle un roi et joue avec son partenaire secret, qui touche un tiers de sa part (le preneur deux tiers). Si le roi appelé est au chien, le preneur joue seul.',
    en: 'With 5 players, the taker calls a king and plays with a secret partner, who gets a third of the share (the taker two thirds). If the called king is in the dog, the taker plays alone.',
  },
});
