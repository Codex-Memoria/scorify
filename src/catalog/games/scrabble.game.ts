import { defineGame } from '@/catalog/types';

export const scrabble = defineGame({
  id: 'scrabble',
  name: { fr: 'Scrabble', en: 'Scrabble' },
  category: 'board',
  box: { publisher: 'Mattel', designers: ['Alfred Mosher Butts'], year: 1948, playMinutes: { min: 60, max: 60 }, minAge: 10 },
  rules: { allowNegative: true, maxPlayers: 4 },
  summary: {
    fr: 'On forme des mots sur la grille avec ses lettres. Chaque mot rapporte selon ses lettres et les cases spéciales. La partie s’arrête quand le sac est vide et qu’un joueur a posé toutes ses lettres, ou quand plus personne ne peut jouer. Le plus haut total gagne.',
    en: 'Form words on the board with your letter tiles. Each word scores by its letters and the premium squares. The game ends when the bag is empty and a player has laid all their tiles, or when nobody can play any more. The highest total wins.',
  },
  scoringHelp: {
    fr: 'Additionnez la valeur des lettres ; les cases lettre et mot comptent double ou triple, seulement au tour où l’on pose dessus. Chaque mot formé ou prolongé compte, et le joker vaut 0 mais profite des cases mot. Poser ses sept lettres d’un coup : +50. À la fin, chacun retire la valeur de ses lettres restantes ; celui qui a fini ajoute celles des autres, sauf si la partie s’arrête bloquée.',
    en: 'Add up the letter values; letter and word squares count double or triple, only on the turn a tile is laid on them. Every word formed or extended scores, and a blank is worth 0 but still gets word squares. Playing all seven tiles at once: +50. At the end, everyone subtracts their remaining letters; whoever went out adds the others’, unless the game ends blocked.',
  },
  variants: {
    fr: 'Au Scrabble Duplicate, tout le monde joue le même tirage et cherche le meilleur coup. Les règles de tournoi utilisent la liste officielle des mots et pénalisent les contestations injustifiées.',
    en: 'In Duplicate Scrabble, everyone plays the same rack and looks for the best move. Tournament rules use the official word list and penalise wrong challenges.',
  },
});
