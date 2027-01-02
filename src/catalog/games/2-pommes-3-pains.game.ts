import { defineGame } from '@/catalog/types';

export const twoPommesThreePains = defineGame({
  id: '2-pommes-3-pains',
  name: { fr: '2 Pommes 3 Pains', en: '2 Pommes 3 Pains' },
  aliases: ['Deux pommes trois pains'],
  category: 'party',
  box: { publisher: 'Prétexte', designers: ['Tommy Paupe', 'Clément Gustave'], year: 2024, playMinutes: { min: 15, max: 15 }, minAge: 8 },
  rules: { winCondition: 'lowest', finalScoring: true, maxPlayers: 6 },
  summary: {
    fr: 'On annonce à voix haute le total de pommes puis de pains visibles sur trois piles. La partie s’arrête quand la pioche est vide.',
    en: 'Call out the total of apples, then loaves, showing on three piles. The game ends when the draw pile is empty.',
  },
  scoringHelp: {
    fr: 'Une erreur fait ramasser les cartes du centre. À la fin, comptez 1 point par carte ramassée : le moins de cartes gagne.',
    en: 'A mistake makes you take the cards in the centre. At the end, count 1 point per card taken: fewest cards wins.',
  },
});
