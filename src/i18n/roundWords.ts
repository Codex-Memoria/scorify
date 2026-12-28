/** Every phrase that names a round, written whole: its noun changes the grammar around it. */
export interface RoundWords {
  /** The noun alone, above the board's counter. */
  readonly name: string;
  readonly count: (count: number) => string;
  readonly none: string;
  readonly firstToPlay: string;
  readonly limit: string;
  readonly oneLess: string;
  readonly oneMore: string;
  readonly finishedSheet: string;
  readonly podiumLabel: (game: string, round: number) => string;
  readonly after: (round: number) => string;
  readonly gain: (score: string) => string;
  /** The empty board, naming the button that opens the first round. */
  readonly emptyBoard: (button: string) => string;
  readonly finishEmptyBody: string;
  readonly title: (round: number) => string;
  readonly saved: (round: number) => string;
  readonly editLast: string;
  readonly undoLast: string;
  readonly undoTitle: string;
  readonly undoBody: (round: number) => string;
  readonly undoConfirm: string;
  readonly scoresAt: (round: number) => string;
  readonly rowA11y: (name: string, round: number, score: string, total: string) => string;
  readonly chartEmpty: string;
  /** What a screen reader says of the running-total chart of `count` rounds. */
  readonly chartA11y: (count: number) => string;
  /** The short mark of a round: its chart axis and the home badge. */
  readonly tick: (round: number) => string;
  readonly reason: (count: number) => string;
  readonly inLead: string;
  readonly last: (score: string) => string;
  readonly progress: (played: number, max?: number) => string;
  readonly progressA11y: (played: number, max?: number) => string;
  readonly cellA11y: (name: string, round: number, score: string) => string;
  readonly actionsA11y: (round: number) => string;
  readonly detail: (count: number) => string;
  readonly removed: (round: number) => string;
  /** The way back from the confirmation that ends the game. */
  readonly backToRound: string;
  readonly saveFailed: string;
  readonly editTitle: string;
  /** A seat's score of the round and its new total, as a button changes it. */
  readonly stepped: (score: string, total: string) => string;
  readonly finalRound: (who: string, score: string, players: string, many: boolean) => string;
  readonly finalRoundTeam: (who: string, score: string, players: string) => string;
  readonly lastRoundLead: string;
  readonly lastRound: string;
  readonly validate: string;
  readonly saveEdit: string;
  /** Above the playing order: the entry follows it. */
  readonly orderHint: string;
  /** The setting that ends a game after a number of rounds. */
  readonly countLabel: string;
}

/** One set of phrases for each noun a game calls its rounds, matched to a calculator's noun by `roundWordingOf`. */
export type RoundWordsByNoun = Readonly<Record<'round' | 'mene' | 'match', RoundWords>>;
