import { TERRAFORMING_MARS_REMINDER } from '@/catalog/scoring/terraforming-mars.reminder';
import { defineGame } from '@/catalog/types';

export const terraformingMars = defineGame({
  id: 'terraforming-mars',
  name: { fr: 'Terraforming Mars', en: 'Terraforming Mars' },
  category: 'board',
  unconfirmed: true,
  box: { publisher: 'FryxGames', designers: ['Jacob Fryxelius'], year: 2016, playMinutes: { min: 90, max: 120 }, minAge: 12 },
  rules: {
    finalScoring: true,
    allowNegative: true,
    minPlayers: 1,
    maxPlayers: 5,
    sheetLines: [{ id: 'terraformRating' }, { id: 'awards' }, { id: 'milestones' }, { id: 'greeneries' }, { id: 'cities' }, { id: 'cards' }],
  },
  scoringReminder: TERRAFORMING_MARS_REMINDER,
  summary: {
    fr: 'Chaque joueur dirige une entreprise qui rend Mars habitable en montant la température, l’oxygène et les océans. Une fois les trois au maximum, on compte.',
    en: 'Each player runs a corporation making Mars habitable by raising its temperature, oxygen and oceans. Once all three are full, the points are counted.',
  },
  scoringHelp: {
    fr: 'Additionnez : votre niveau de terraformation, les récompenses et les objectifs, 1 par forêt, 1 par forêt voisine de chacune de vos villes, et les points de vos cartes (certaines en retirent).',
    en: 'Add up: your terraform rating, awards and milestones, 1 per greenery, 1 per greenery next to each of your cities, and the points on your cards (some take points off).',
  },
});
