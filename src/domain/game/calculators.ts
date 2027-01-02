import type { EntrySheet } from './entrySheet';
import type { Calculator, Rules } from './types';

/** What a calculator is, as data: the rules and screens read these, never the calculator's name. */
export interface Traits {
  /** The sheet that enters its rounds; free entry has none of its own. */
  readonly sheet: EntrySheet | undefined;
  /** Whether the game's screen is the calculator's sheet: it has no board of rounds. */
  readonly sheetIsScreen: boolean;
  /** Whether a round's scores follow from what the sheet recorded (pins, darts, boxes, match), so a round is deleted, never scored again by hand. */
  readonly recorded: boolean;
  /** Whether a round keeps the deal its sheet was filled from, to reopen it; its scores then follow from that deal and the points the round before held. */
  readonly keepsDeal: boolean;
  /** Whether the sheet works whatever the number of seats; the others fix who plays (two sides, a lineup, a record per seat). */
  readonly openTable: boolean;
  /** Whether totals can be floored at 0: only rounds typed by hand can take points off a total. */
  readonly floorsTotals: boolean;
  /** Whether the game chooses what reaching its target does: a calculator has an end of its own. */
  readonly choosesTargetEnd: boolean;
  /** Whether the game can switch between points, wins and finish order, which a calculator that counts for itself cannot. */
  readonly choosesCounting: boolean;
  /** Whether the game chooses its quick buttons: Manille's bar in total mode and Klaverjas's for roem are the entry itself and so always show. */
  readonly choosesQuickButtons: boolean;
  /** Whether the game can end after a number of rounds: a finish order is one round, a darts round one visit (the visits are limited instead). */
  readonly roundLimit: boolean;
  /** Whether the points of a round played depend on the target (a Mölkky total past it falls back, a darts visit under it is a bust), so it is set before the first. */
  readonly targetScoresRounds: boolean;
  /** Whether a round is one seat's turn: the 0 of the others says nothing of their play. */
  readonly turnPerSeat: boolean;
  /** The field of `Rules` holding the variants only this calculator reads. */
  readonly variants: VariantsField | undefined;
  /** Whether the game offers to draw who starts, by coin or by seat: not table football, nor the point race. */
  readonly startDraw: boolean;
  /** What a round is called: a darts round is a visit, a pétanque one a mène, a table-football one a match. */
  readonly roundNoun: RoundNoun;
  /** Whether the chart draws the running total alone and numbers its rounds plainly: a round is a series of points, an end or a match, not a turn of the table (« T3 »). */
  readonly runningTotalChart: boolean;
  /** What names the winner of an ended game: the ranking, or nobody (darts, whose totals are points taken off); a calculator's own decided winner (`decidedWinnerOf`) comes before either. */
  readonly winnerBy: 'ranking' | 'nobody';
}

/** The fields of `Rules` that hold one calculator's variants. */
export type VariantsField = 'belote' | 'coinche' | 'hearts' | 'manille' | 'klaverjas' | 'skat' | 'doppelkopf' | 'molkky' | 'darts' | 'babyfoot';

/** What a round of a game is called. */
export type RoundNoun = 'round' | 'visit' | 'mene' | 'match';

/** Free entry: no calculator, rounds typed by hand. */
const FREE_ENTRY: Traits = {
  sheet: undefined,
  sheetIsScreen: false,
  recorded: false,
  keepsDeal: false,
  openTable: true,
  floorsTotals: true,
  choosesTargetEnd: true,
  choosesCounting: true,
  choosesQuickButtons: true,
  roundLimit: true,
  targetScoresRounds: false,
  turnPerSeat: false,
  variants: undefined,
  startDraw: true,
  roundNoun: 'round',
  runningTotalChart: false,
  winnerBy: 'ranking',
};

/** What most calculators are: a sheet of their own that scores its rounds and fixes who plays. */
const SCORING_SHEET: Omit<Traits, 'sheet'> = {
  sheetIsScreen: false,
  recorded: false,
  keepsDeal: false,
  openTable: false,
  floorsTotals: false,
  choosesTargetEnd: false,
  choosesCounting: false,
  choosesQuickButtons: true,
  roundLimit: true,
  targetScoresRounds: false,
  turnPerSeat: false,
  variants: undefined,
  startDraw: true,
  roundNoun: 'round',
  runningTotalChart: false,
  winnerBy: 'ranking',
};

/** Every calculator, so adding one to `Calculator` without a row here fails to compile. Data only: the functions that replay a calculator import its rules. */
export const CALCULATORS: Readonly<Record<Calculator, Traits>> = {
  tarot: { ...SCORING_SHEET, sheet: 'tarot' },
  belote: { ...SCORING_SHEET, sheet: 'belote', keepsDeal: true, variants: 'belote' },
  coinche: { ...SCORING_SHEET, sheet: 'belote', keepsDeal: true, variants: 'coinche' },
  milleBornes: { ...SCORING_SHEET, sheet: 'milleBornes' },
  uno: { ...SCORING_SHEET, sheet: 'uno', openTable: true },
  unoFlip: { ...SCORING_SHEET, sheet: 'uno', openTable: true },
  skyjo: { ...SCORING_SHEET, sheet: 'skyjo', openTable: true },
  hearts: { ...SCORING_SHEET, sheet: 'hearts', variants: 'hearts' },
  manille: { ...SCORING_SHEET, sheet: 'manille', variants: 'manille', choosesQuickButtons: false },
  klaverjas: { ...SCORING_SHEET, sheet: 'klaverjas', variants: 'klaverjas', choosesQuickButtons: false },
  skat: { ...SCORING_SHEET, sheet: 'skat', variants: 'skat' },
  doppelkopf: { ...SCORING_SHEET, sheet: 'doppelkopf', variants: 'doppelkopf' },
  yams: { ...SCORING_SHEET, sheet: 'yams', recorded: true },
  wins: { ...SCORING_SHEET, sheet: 'wins', openTable: true, choosesCounting: true },
  finishOrder: { ...SCORING_SHEET, sheet: 'finishOrder', choosesCounting: true, roundLimit: false },
  petanque: { ...SCORING_SHEET, runningTotalChart: true, sheet: 'mene', roundNoun: 'mene' },
  palet: { ...SCORING_SHEET, runningTotalChart: true, sheet: 'mene', roundNoun: 'mene' },
  babyfoot: {
    ...SCORING_SHEET,
    runningTotalChart: true,
    startDraw: false,
    sheet: 'babyfoot',
    recorded: true,
    variants: 'babyfoot',
    roundNoun: 'match',
  },
  pingPong: { ...SCORING_SHEET, runningTotalChart: true, sheet: 'pingPong', recorded: true, roundNoun: 'match' },
  perPoint: {
    ...SCORING_SHEET,
    runningTotalChart: true,
    startDraw: false,
    sheetIsScreen: true,
    sheet: 'perPoint',
    recorded: true,
    choosesCounting: true,
    roundLimit: false,
    turnPerSeat: true,
  },
  molkky: { ...SCORING_SHEET, sheet: 'molkky', recorded: true, targetScoresRounds: true, turnPerSeat: true, variants: 'molkky' },
  darts: {
    ...SCORING_SHEET,
    sheet: 'darts',
    recorded: true,
    roundLimit: false,
    targetScoresRounds: true,
    turnPerSeat: true,
    variants: 'darts',
    roundNoun: 'visit',
    winnerBy: 'nobody',
  },
};

/** The traits of the calculator of `rules`, or of free entry when it has none. */
export function traitsOf(rules: Pick<Rules, 'calculator'>): Traits {
  return rules.calculator === undefined ? FREE_ENTRY : CALCULATORS[rules.calculator];
}
