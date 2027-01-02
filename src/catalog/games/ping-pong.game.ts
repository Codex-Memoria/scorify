import { defineGame } from '@/catalog/types';

export const pingPong = defineGame({
  id: 'ping-pong',
  name: { fr: 'Ping-pong', en: 'Table tennis' },
  aliases: ['Tennis de table'],
  category: 'outdoor',
  box: { traditional: true },
  rules: { minPlayers: 2, maxPlayers: 2, calculator: 'pingPong' },
  summary: {
    fr: 'Deux joueurs se renvoient la balle par-dessus le filet. On enchaîne les matchs ; le classement compte les matchs gagnés.',
    en: 'Two players hit the ball back and forth over the net. Matches follow one another; the ranking counts the matches won.',
  },
  scoringHelp: {
    fr: 'Une manche se gagne à 11 points avec 2 points d’écart. Le service change tous les 2 points, puis à chaque point à partir de 10–10. Le match se joue en 3, 5 ou 7 manches.',
    en: 'A game is won at 11 points with a 2-point lead. Service changes every 2 points, then every point from 10–10. A match is the best of 3, 5 or 7 games.',
  },
});
