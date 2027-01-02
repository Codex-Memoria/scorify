import { WELCOME_TO_REMINDER } from '@/catalog/scoring/welcome-to.reminder';
import { defineGame } from '@/catalog/types';

export const welcomeTo = defineGame({
  id: 'welcome-to',
  name: { fr: 'Welcome To…', en: 'Welcome To…' },
  aliases: ['Welcome to Your Perfect Home'],
  category: 'board',
  unconfirmed: true,
  box: { publisher: 'Blue Cocker', designers: ['Benoit Turpin'], year: 2018, playMinutes: { min: 20, max: 40 }, minAge: 10 },
  rules: {
    finalScoring: true,
    allowNegative: true,
    minPlayers: 1,
    maxPlayers: 12,
    sheetLines: [
      { id: 'cityPlans' },
      { id: 'parks' },
      { id: 'pools' },
      { id: 'tempAgencies' },
      { id: 'estates' },
      { id: 'bisHouses', subtracts: true },
      { id: 'permitRefusals', subtracts: true },
    ],
  },
  scoringReminder: WELCOME_TO_REMINDER,
  summary: {
    fr: 'Jeu de numéros à feuilles : on numérote les maisons de trois rues en choisissant parmi des combinaisons communes. Tout se compte à la fin.',
    en: 'A flip-and-write game: number the houses of three streets by picking among shared combinations. Everything is counted at the end.',
  },
  scoringHelp: {
    fr: 'Le bas de la feuille récapitule les catégories : plans d’urbanisme, parcs, piscines, agences d’intérim, lotissements. Additionnez-les et retirez les maisons « bis » et les refus de permis.',
    en: 'The bottom of the sheet lists the categories: city plans, parks, pools, temp agencies, estates. Add them up and subtract bis houses and refused permits.',
  },
});
