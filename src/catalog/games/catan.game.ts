import { defineGame } from '@/catalog/types';

export const catan = defineGame({
  id: 'catan',
  name: { fr: 'Catan', en: 'Catan' },
  aliases: [
    'Les Colons de Catane',
    'The Settlers of Catan',
    'Die Siedler von Catan',
    'Los colonos de Catán',
    'I coloni di Catan',
    'De Kolonisten van Catan',
    'Osadnicy z Catanu',
  ],
  category: 'board',
  box: { publisher: 'Kosmos', designers: ['Klaus Teuber'], year: 1995, playMinutes: { min: 75, max: 75 }, minAge: 10 },
  rules: { targetScore: 10, minPlayers: 3, maxPlayers: 4 },
  summary: {
    fr: 'On récolte des ressources pour bâtir routes, colonies et villes. Le premier à 10 points de victoire pendant son tour gagne aussitôt.',
    en: 'Gather resources to build roads, settlements and cities. The first to reach 10 victory points on their turn wins at once.',
  },
  scoringHelp: {
    fr: 'Colonie 1 point, ville 2, route la plus longue 2, armée la plus puissante 2, carte point de victoire 1. Saisissez le total de chacun à chaque tour, ou seulement à la fin.',
    en: 'Settlement 1 point, city 2, longest road 2, largest army 2, victory point card 1. Enter everyone’s total each round, or only at the end.',
  },
});
