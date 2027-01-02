import { traitsOf } from './calculators';
import { isFinishOrder } from './counting';
import type { DealGame } from './dealRounds';
import { dealLockOf } from './dealRounds';
import type { Game } from './types';

/**
 * Which sheet enters a game's rounds. Sheets that pit two sides against each other need exactly two
 * seats; any other game falls back to free entry.
 */
export type EntrySheet =
  | 'tarot'
  | 'milleBornes'
  | 'uno'
  | 'skyjo'
  | 'hearts'
  | 'yams'
  | 'wins'
  | 'finishOrder'
  | 'molkky'
  | 'darts'
  | 'babyfoot'
  | 'pingPong'
  | 'perPoint'
  | 'mene'
  | 'manille'
  | 'klaverjas'
  | 'belote'
  | 'final'
  | 'round';

const TWO_SIDED: ReadonlySet<EntrySheet> = new Set<EntrySheet>(['babyfoot', 'pingPong', 'mene', 'manille', 'klaverjas', 'belote']);

/** Whether a game with `seats` seats can be entered on `sheet`. */
export function canEnterOnSheet(sheet: EntrySheet, seats: number): boolean {
  return !TWO_SIDED.has(sheet) || seats === 2;
}

/** The sheet for the game's next round: its calculator when the seats fit, else final or free entry. */
export function entrySheet(game: Pick<Game, 'rulesSnapshot' | 'participants' | 'rounds'>): EntrySheet {
  const { sheet } = traitsOf(game.rulesSnapshot);
  if (sheet && canEnterOnSheet(sheet, game.participants.length)) return sheet;
  return game.rulesSnapshot.finalScoring && game.rounds.length === 0 ? 'final' : 'round';
}

/**
 * The sheet that corrects round `index` (1-based) of `game`: free entry, except for a finish order, whose only
 * round is the order itself and whose points typed by hand would no longer be the seats minus the place, for an
 * end-of-game sheet, reopened on its lines, and for a Belote or Coinche deal that can be reopened (dealLockOf),
 * whose scores then follow from the deal.
 */
export function correctionSheet(game: DealGame, index: number): Extract<EntrySheet, 'round' | 'finishOrder' | 'belote' | 'final'> {
  if (isFinishOrder(game.rulesSnapshot)) return 'finishOrder';
  if (game.rounds[index - 1]?.sheet) return 'final';

  return traitsOf(game.rulesSnapshot).keepsDeal && !dealLockOf(game, index) ? 'belote' : 'round';
}
