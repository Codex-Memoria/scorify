import { defineGame } from '@/catalog/types';

export const smileLife = defineGame({
  id: 'smile-life',
  name: { fr: 'Smile Life', en: 'Smile Life' },
  category: 'cards',
  box: { publisher: 'Smile Life', designers: ['Alexandre Seba'], playMinutes: { min: 45, max: 60 }, minAge: 12 },
  rules: { finalScoring: true, maxPlayers: 6 },
  summary: {
    fr: 'On construit sa vie en cartes (études, métier, amours, enfants…) pendant que les autres vous tendent des pièges. Tout se compte à la fin.',
    en: 'Build your life in cards (studies, job, love, children…) while the others set traps for you. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Additionnez les sourires indiqués sur les cartes posées devant vous.',
    en: 'Add up the smiles shown on the cards in front of you.',
  },
});
