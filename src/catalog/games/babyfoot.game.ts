import { defineGame } from '@/catalog/types';

export const babyfoot = defineGame({
  id: 'babyfoot',
  name: { fr: 'Baby-foot', en: 'Table football' },
  aliases: ['Foosball', 'Kicker'],
  category: 'outdoor',
  box: { traditional: true },
  rules: { minPlayers: 2, maxPlayers: 4, teamPlay: true, calculator: 'babyfoot' },
  summary: {
    fr: 'Deux camps, seuls ou à deux, manœuvrent leurs barres de joueurs pour envoyer la balle dans le but adverse. On enchaîne les matchs ; le classement compte les matchs gagnés.',
    en: 'Two sides, alone or in pairs, work their rods of players to send the ball into the other goal. Matches follow one another; the ranking counts the matches won.',
  },
  scoringHelp: {
    fr: 'Chaque but compte 1. Le match va au premier camp qui atteint le nombre de buts choisi : 5 en compétition internationale, où il faut souvent gagner trois manches, souvent 10 ou 11 dans les bars. Dans les bars, on joue parfois des règles maison, à choisir dans les règles de la partie : le demi (but marqué depuis la barre des demis) peut rester en suspens jusqu’au but suivant ou être pénalisé, et la gamelle (balle qui entre dans le but et en ressort) retire un point à l’équipe qui la subit.',
    en: 'Each goal counts 1. The match goes to the first side to reach the chosen number of goals: 5 in international competitions, where a win often takes three games, often 10 or 11 in bars. Bars sometimes play house rules, set in the game’s rules: the demi (a goal shot from the midfield rod) can stay pending until the next goal or be penalised, and the gamelle (a ball that goes into the goal and comes back out) takes a point off the side that suffers it.',
  },
});
