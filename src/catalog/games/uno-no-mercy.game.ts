import { defineGame } from '@/catalog/types';

export const unoNoMercy = defineGame({
  id: 'uno-no-mercy',
  name: { fr: 'Uno No Mercy', en: 'Uno No Mercy' },
  aliases: ['Uno sans pitié', 'Uno Show ’em No Mercy'],
  category: 'cards',
  box: { publisher: 'Mattel', year: 2023, playMinutes: { min: 15, max: 15 }, minAge: 7 },
  rules: { maxPlayers: 8, rotatingDealer: true, calculator: 'wins' },
  summary: {
    fr: 'Uno sans pitié : cartes +6 et +10, pénalités qui se cumulent, 7 pour échanger sa main et 0 pour faire tourner les mains. Un joueur qui a 25 cartes en main est éliminé.',
    en: 'Uno without mercy: Draw Six and Draw Ten cards, stacking penalties, 7 to swap hands and 0 to pass them round. A player holding 25 cards is out.',
  },
  scoringHelp: {
    fr: 'La règle ne compte pas de points : la manche est gagnée par qui vide sa main en premier, ou par le dernier joueur encore en jeu. Notez 1 point par manche gagnée.',
    en: 'The rules count no points: the round goes to whoever empties their hand first, or to the last player still in. Note 1 point per round won.',
  },
  variants: {
    fr: 'Certaines tables comptent les cartes restées chez les perdants, comme au Uno. Une partie plus douce supprime l’élimination à 25 cartes. Selon l’édition, on joue de 2 à 6 ou de 2 à 8.',
    en: 'Some tables count the cards left in the losers’ hands, as in Uno. A gentler game drops the 25-card elimination. Depending on the edition, 2 to 6 or 2 to 8 play.',
  },
});
