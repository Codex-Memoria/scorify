import { defineGame } from '@/catalog/types';

export const moutonMouton = defineGame({
  id: 'mouton-mouton',
  name: { fr: 'Mouton-Mouton', en: 'Mouton-Mouton' },
  category: 'party',
  box: { publisher: 'ATM Gaming', designers: ['Antoine G', 'Remy W'], year: 2025, playMinutes: { min: 20, max: 20 }, minAge: 12 },
  rules: { teamPlay: true, minPlayers: 3, maxPlayers: 8 },
  incomplete: true,
  summary: {
    fr: 'Les partenaires complètent une même phrase en même temps et doivent dire le même mot.',
    en: 'Partners complete the same sentence at the same time and must say the same word.',
  },
  scoringHelp: {
    fr: 'Chaque accord fait gagner une carte ; on peut sécuriser ses cartes ou continuer, et un raté fait perdre celles qui ne sont pas sécurisées. Saisissez les cartes gagnées par équipe.',
    en: 'Each match wins a card; bank your cards or push on, and a miss loses those not banked. Enter the cards won by each team.',
  },
  variants: {
    fr: 'Version express : la première équipe à 7 cartes gagne.',
    en: 'Express version: the first team to 7 cards wins.',
  },
});
