import { defineGame } from '@/catalog/types';

export const darts = defineGame({
  id: 'darts',
  name: { fr: 'Fléchettes', en: 'Darts' },
  aliases: ['501', '301'],
  category: 'outdoor',
  box: { traditional: true },
  rules: { targetScore: 501, minPlayers: 2, maxPlayers: 8, calculator: 'darts' },
  summary: {
    fr: 'Chacun lance trois fléchettes par volée sur la cible et retire leurs points de son score de départ, 501 le plus souvent. Le premier à finir pile à 0 gagne.',
    en: 'Each player throws three darts a visit at the board and takes their points off a starting score, most often 501. The first to finish at exactly 0 wins.',
  },
  scoringHelp: {
    fr: 'Un secteur vaut son numéro, le double sur l’anneau extérieur, le triple sur l’anneau du milieu. Le bull extérieur vaut 25, le bull 50. La dernière fléchette doit tomber dans un double ou dans le bull : une volée qui passe sous 0, laisse 1 ou atteint 0 sans double est annulée.',
    en: 'A sector scores its number, double on the outer ring, treble on the middle ring. The outer bull scores 25, the bullseye 50. The last dart must land in a double or the bullseye: a visit that goes below 0, leaves 1 or reaches 0 without a double does not count.',
  },
  variants: {
    fr: 'On joue aussi en 301 ou en 701. Certaines tables demandent d’ouvrir sur un double, ou laissent finir sur n’importe quelle fléchette, ou sur un double ou un triple (« master »).',
    en: 'The game is also played from 301 or 701. Some tables ask to start on a double, or let any dart finish, or a double or a treble (“master out”).',
  },
});
