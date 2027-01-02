import { defineGame } from '@/catalog/types';

export const klaverjas = defineGame({
  id: 'klaverjas',
  name: { fr: 'Klaverjas', en: 'Klaverjas' },
  category: 'cards',
  box: { traditional: true },
  unconfirmed: true,
  rules: { maxRounds: 16, minPlayers: 4, maxPlayers: 4, teamPlay: true, rotatingDealer: true, calculator: 'klaverjas' },
  summary: {
    fr: 'Le cousin néerlandais de la belote, à 32 cartes et en deux équipes de deux : qui choisit l’atout doit faire plus de la moitié des points. On joue 16 donnes ; le plus haut total gagne.',
    en: 'The Dutch cousin of Belote, with 32 cards and two teams of two: whoever chooses trumps must take more than half the points. Play 16 deals; the highest total wins.',
  },
  scoringHelp: {
    fr: 'Une donne vaut 162 points, dont 10 pour le dernier pli, plus les annonces (roem) : suite de trois 20, de quatre 50, roi et dame d’atout 20, quatre cartes identiques 100 (valets 200 à beaucoup de tables), et 100 si l’équipe qui a choisi l’atout fait tous les plis. Si elle ne fait pas plus que l’autre, elle marque 0 et ses adversaires prennent tout, annonces comprises.',
    en: 'A deal is worth 162 points, 10 of them for the last trick, plus announcements (roem): run of three 20, run of four 50, king and queen of trumps 20, four of a kind 100 (jacks 200 at many tables), and 100 if the team that chose trumps takes every trick. If it does not take more than the other, it scores 0 and its opponents take everything, announcements included.',
  },
  variants: {
    fr: 'Certaines tables jouent jusqu’à 1 500 points au lieu de 16 donnes : réglez l’objectif et retirez le nombre de tours. Quand une équipe contre (kraken), la gagnante prend tous les points de la donne, doublés. Dans les variantes du jeu, choisissez si quatre valets valent 100 ou 200, si le contre multiplie aussi les annonces et si un capot de la défense rapporte 100.',
    en: 'Some tables play to 1,500 points instead of 16 deals: set the target and remove the number of rounds. When a team doubles (kraken), the winners take all the points of the deal, doubled. In the game variants, choose whether four jacks are worth 100 or 200, whether doubling also multiplies the announcements, and whether a capot by the defence earns 100.',
  },
});
