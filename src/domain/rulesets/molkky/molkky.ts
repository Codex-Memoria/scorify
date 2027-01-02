import type { ParticipantId } from '@/domain/game/ids';
import type { Game, GameRound, MolkkyThrow, MolkkyVariants, Rules } from '@/domain/game/types';
import { onlyItem } from '@/lib/list';
import { entriesOf } from '@/lib/records';

/**
 * Mölkky, per the French Mölkky Federation: one pin scores its number, several score how many fell;
 * exactly 50 wins (or the game's own target), more drops back to half of it, and three misses in a
 * row put a player out, the last one in then winning with 50 (law 4). Pure functions: the rounds so far in, the scores, the misses and who throws
 * next out.
 */

/** What a game is played to: the exact score that wins, the score a throw past it drops back to, and the variants. */
export interface MolkkyGoal {
  readonly target: number;
  readonly fallback: number;
  readonly variants: MolkkyVariants;
}

/** A round as the game replays it: a throw, or scores typed by hand. */
type PlayedRound = Pick<GameRound, 'scores' | 'molkky'>;

/** The game as the rounds so far leave it. */
export interface MolkkyState {
  readonly scores: Readonly<Record<ParticipantId, number>>;
  /** Misses in a row, by player. */
  readonly misses: Readonly<Record<ParticipantId, number>>;
  /** Players out after three misses in a row. */
  readonly out: readonly ParticipantId[];
  /** The times every player still in has thrown: the fewest any of them has. */
  readonly turnsEach: number;
  /** Who throws next: the first player in with the fewest throws, so a throw deleted gives no one a turn too many. */
  readonly turnId: ParticipantId;
  /** At exactly the target, or the last player still in. */
  readonly winnerId?: ParticipantId;
  /** How the winner won, set with `winnerId`. */
  readonly wonBy?: 'target' | 'lastStanding';
}

/** A throw to score: the seats, the game as it stands, the throw and the goal played to (the federation's when absent). */
export interface ThrowToScore {
  readonly ids: readonly ParticipantId[];
  readonly state: Pick<MolkkyState, 'scores' | 'misses' | 'winnerId'>;
  readonly throwing: MolkkyThrow;
  readonly goal?: MolkkyGoal;
}

/** A player's score and misses in a row, and whether the game has other players. */
interface PlayerScore {
  readonly score: number;
  readonly misses: number;
  readonly hasRivals: boolean;
}

/** The running scores while rounds replay; addRound updates it in place. */
interface Tally {
  scores: Record<ParticipantId, number>;
  misses: Record<ParticipantId, number>;
  /** Times each player has thrown, a round typed by hand counting once for all. */
  thrown: Record<ParticipantId, number>;
  out: Set<ParticipantId>;
  readonly hasRivals: boolean;
  winnerId?: ParticipantId;
  wonBy?: 'target' | 'lastStanding';
}

/** The exact score that wins by the federation's rules; a throw past it drops the player back to half. */
const MOLKKY_TARGET = 50;
/** Misses in a row that send a player back to 0 and out, unless the `misses: 'reset'` variant keeps them in. */
export const MAX_MISSES = 3;

/** The pins as they stand at the start, back row first. */
export const PIN_ROWS: readonly (readonly number[])[] = [
  [7, 9, 8],
  [5, 11, 12, 6],
  [3, 10, 4],
  [1, 2],
];

/** The federation's game: to exactly 50, back to 25, three misses out. */
const STANDARD_GOAL = molkkyGoal({});

/** The game's goal: its target when the table set one, else 50, with half of it to fall back to. */
export function molkkyGoal(rules: Pick<Rules, 'targetScore' | 'molkky'>): MolkkyGoal {
  const target = rules.targetScore ?? MOLKKY_TARGET;
  return { target, fallback: Math.floor(target / 2), variants: rules.molkky ?? {} };
}

/** One pin scores its number, several score how many fell, none is a miss. */
export function throwPoints(pins: readonly number[]): number {
  return onlyItem(pins) ?? pins.length;
}

/** The game after replaying `rounds` in order; throws by unknown players, by players out or after a win change nothing. */
export function molkkyState(ids: readonly ParticipantId[], rounds: readonly PlayedRound[], goal: MolkkyGoal = STANDARD_GOAL): MolkkyState {
  const tally = emptyTally(ids);
  for (const round of rounds) addRound(tally, round, goal);
  const { scores, misses, out, winnerId, wonBy } = tally;

  return { scores, misses, out: [...out], ...turnOf(ids, tally), ...(winnerId && wonBy ? { winnerId, wonBy } : {}) };
}

/** The state `game`'s rounds leave, replayed to the goal of its own rules. */
export function molkkyStateOf({
  participants,
  rounds,
  rulesSnapshot,
}: Pick<Game, 'participants' | 'rounds'> & { readonly rulesSnapshot: Pick<Rules, 'targetScore' | 'molkky'> }): MolkkyState {
  return molkkyState(
    participants.map((p) => p.id),
    rounds,
    molkkyGoal(rulesSnapshot)
  );
}

function emptyTally(ids: readonly ParticipantId[]): Tally {
  return {
    scores: Object.fromEntries(ids.map((id) => [id, 0])),
    misses: Object.fromEntries(ids.map((id) => [id, 0])),
    thrown: Object.fromEntries(ids.map((id) => [id, 0])),
    out: new Set(),
    hasRivals: ids.length > 1,
  };
}

/** Adds one round to the tally: its throw, or its typed scores. */
function addRound(tally: Tally, round: PlayedRound, goal: MolkkyGoal): void {
  if (round.molkky) addThrow(tally, round.molkky, goal);
  else addTypedScores(tally, round.scores, goal);
}

/** Adds scores typed by hand, which count in the totals the next throws add to; the first player they bring to exactly the target wins. */
function addTypedScores(tally: Tally, typed: PlayedRound['scores'], goal: MolkkyGoal): void {
  for (const [id, score] of entriesOf(tally.scores)) {
    const next = score + (typed[id] ?? 0);
    tally.scores[id] = next;
    tally.thrown[id] = (tally.thrown[id] ?? 0) + 1;
    if (next === goal.target && next !== score) nameWinner(tally, id, 'target');
  }
}

/** Adds one throw to the tally; throws by unknown players, by players out (see afterThrow) or after a win change nothing. */
function addThrow(tally: Tally, t: MolkkyThrow, goal: MolkkyGoal): void {
  const score = tally.scores[t.by];
  const misses = tally.misses[t.by];
  if (score === undefined || misses === undefined || tally.winnerId) return;
  const next = afterThrow({ score, misses, hasRivals: tally.hasRivals }, throwPoints(t.pins), goal);
  tally.scores[t.by] = next.score;
  tally.misses[t.by] = next.misses;
  tally.thrown[t.by] = (tally.thrown[t.by] ?? 0) + 1;
  if (next.score === goal.target) nameWinner(tally, t.by, 'target');
  if (!next.out) return;
  tally.out.add(t.by);
  // Named as soon as the others are out: once a throw is deleted, the rounds after could put this player out too.
  const last = onlyItem(playersIn(tally));
  if (last === undefined || tally.winnerId) return;
  tally.scores[last] = goal.target;
  nameWinner(tally, last, 'lastStanding');
}

/** Records the first winner; a later one changes nothing. */
function nameWinner(tally: Tally, id: ParticipantId, wonBy: 'target' | 'lastStanding'): void {
  if (tally.winnerId) return;
  tally.winnerId = id;
  tally.wonBy = wonBy;
}

/** The players still in. */
function playersIn(tally: Tally): ParticipantId[] {
  return entriesOf(tally.scores).flatMap(([id]) => (tally.out.has(id) ? [] : [id]));
}

/** The player's score, misses and whether they are out after one more throw; against rivals, a player already out stays as they are. */
function afterThrow({ score, misses, hasRivals }: PlayerScore, points: number, { target, fallback, variants }: MolkkyGoal) {
  // The reset variant sends the count back to 0, so a player at MAX_MISSES is out.
  if (hasRivals && misses >= MAX_MISSES) return { score, misses, out: true };
  if (points > 0) {
    const raw = score + points;
    return { score: raw > target ? fallback : raw, misses: 0, out: false };
  }
  if (misses + 1 < MAX_MISSES) return { score, misses: misses + 1, out: false };
  // Three misses: back to 0, and out unless the variant keeps the player in or no one else plays.
  return { score: 0, misses: variants.misses === 'reset' ? 0 : MAX_MISSES, out: hasRivals && variants.misses !== 'reset' };
}

/** Who throws next among the players in, and the times each of them has thrown. */
function turnOf(ids: readonly ParticipantId[], { out, thrown }: Tally): Pick<MolkkyState, 'turnId' | 'turnsEach'> {
  const waiting = ids.filter((id) => !out.has(id));
  const turnsEach = Math.min(...waiting.map((id) => thrown[id] ?? 0));
  const turnId = waiting.find((id) => thrown[id] === turnsEach);
  if (turnId === undefined) throw new Error('A Mölkky game needs at least one player');

  return { turnId, turnsEach };
}

/** One throw as a round: the change in the thrower's score, what the last player in gains by their exit, nothing once the game is won. */
export function throwScores({ ids, state, throwing, goal = STANDARD_GOAL }: ThrowToScore): Record<ParticipantId, number> {
  const current = { score: state.scores[throwing.by] ?? 0, misses: state.misses[throwing.by] ?? 0, hasRivals: ids.length > 1 };
  const next = afterThrow(current, throwPoints(throwing.pins), goal);
  const changes = Object.fromEntries(ids.map((id) => [id, 0]));
  if (state.winnerId) return changes;
  const last = next.out ? onlyItem(ids.filter((id) => id !== throwing.by && !isOut(state, id))) : undefined;
  if (last !== undefined) changes[last] = goal.target - (state.scores[last] ?? 0);

  return { ...changes, [throwing.by]: next.score - current.score };
}

/** Against rivals only an exit leaves `MAX_MISSES` misses on a player's count. */
function isOut({ misses }: Pick<MolkkyState, 'misses'>, id: ParticipantId): boolean {
  return (misses[id] ?? 0) >= MAX_MISSES;
}

/**
 * The rounds with each throw's score worked out again from the throws before it, so deleting a
 * throw in the middle keeps every total right. Rounds without a throw keep their scores.
 */
export function replayMolkkyRounds(ids: readonly ParticipantId[], rounds: readonly GameRound[], goal: MolkkyGoal = STANDARD_GOAL): GameRound[] {
  const tally = emptyTally(ids);
  return rounds.map((round) => {
    const scores = round.molkky ? throwScores({ ids, state: tally, throwing: round.molkky, goal }) : round.scores;
    addRound(tally, round, goal);

    return round.molkky ? { ...round, scores } : round;
  });
}
