import type { ParticipantId } from '@/domain/game/ids';
import { scoresForSeat, totalOf } from '@/domain/game/scoring';
import type { DartsVisit, GameRound } from '@/domain/game/types';
import { itemAt } from '@/lib/list';
import type { DartsGoal } from './darts';
import { playVisit } from './darts';

/**
 * A darts game as its visits leave it, one visit a round: each round scores the points its visit took
 * off, so a total is what the seat brought down and the target what it must bring down exactly.
 */

/** The game as the visits so far leave it. */
export interface DartsState {
  /** What each seat still has to bring down to 0. */
  readonly remaining: Readonly<Record<ParticipantId, number>>;
  /** Who throws next: the first seat in playing order with the fewest visits, so a visit taken out or a new order gives no one a visit too many. */
  readonly turnId: ParticipantId;
  /** The seat that finished at exactly 0. */
  readonly winnerId?: ParticipantId;
}

/** The running scores while visits replay; addVisit updates it in place. */
interface Tally {
  remaining: Record<ParticipantId, number>;
  winnerId?: ParticipantId;
}

/** The game after replaying `visits` in order. */
export function dartsState(ids: readonly ParticipantId[], visits: readonly DartsVisit[], goal: DartsGoal): DartsState {
  const tally = emptyTally(ids, goal);
  for (const visit of visits) addVisit(tally, visit, goal);
  const thrown = visitsBy(ids, visits);
  const turnId = itemAt(ids, thrown.indexOf(Math.min(...thrown)), 'Darts thrower');
  return { remaining: tally.remaining, turnId, ...(tally.winnerId ? { winnerId: tally.winnerId } : {}) };
}

function emptyTally(ids: readonly ParticipantId[], goal: DartsGoal): Tally {
  return { remaining: Object.fromEntries(ids.map((id) => [id, goal.start])) };
}

/** Adds one visit to the tally and returns its points; a visit after a finish scores nothing. */
function addVisit(tally: Tally, visit: DartsVisit, goal: DartsGoal): number {
  const left = tally.remaining[visit.by];
  // decode refuses a visit by a seat the game lacks: meeting one here is a bug.
  if (left === undefined) throw new Error(`Darts visit by ${visit.by}, not a seat of the game`);
  if (tally.winnerId) return 0;
  const played = playVisit(left, visit.darts, goal);
  tally.remaining[visit.by] = left - played.points;
  if (played.finished) tally.winnerId = visit.by;
  return played.points;
}

/** The game's visits in the order thrown, leaving out any round entered without one. */
export function dartsVisits(rounds: readonly GameRound[]): DartsVisit[] {
  return rounds.flatMap((round) => (round.darts ? [round.darts] : []));
}

/** The visits every seat has thrown: the fewest any seat has, so a turn counts once all have thrown it. */
export function visitsEach(ids: readonly ParticipantId[], visits: readonly DartsVisit[]): number {
  return Math.min(...visitsBy(ids, visits));
}

/** Whether the next visit, by the one seat still short of the rest, makes every seat reach the visit `limit`. */
export function isLastVisit(ids: readonly ParticipantId[], visits: readonly DartsVisit[], limit: number | undefined): boolean {
  if (limit === undefined) return false;
  const thrown = visitsBy(ids, visits);
  const fewest = Math.min(...thrown);
  return fewest === limit - 1 && thrown.filter((count) => count === fewest).length === 1;
}

/** How many visits each seat of `ids` has thrown, in the same order. */
function visitsBy(ids: readonly ParticipantId[], visits: readonly DartsVisit[]): number[] {
  const thrown = new Map(ids.map((id) => [id, 0]));
  for (const visit of visits) thrown.set(visit.by, (thrown.get(visit.by) ?? 0) + 1);
  return ids.map((id) => thrown.get(id) ?? 0);
}

/**
 * The rounds with each visit's points worked out again from the visits before it: deleting a visit
 * in the middle changes what is left after it, so what busts. Rounds without a visit keep their scores.
 */
export function replayDartsRounds(ids: readonly ParticipantId[], rounds: readonly GameRound[], goal: DartsGoal): GameRound[] {
  const tally = emptyTally(ids, goal);
  return rounds.map((round) => {
    if (!round.darts) return round;
    return { ...round, scores: scoresForSeat(ids, round.darts.by, addVisit(tally, round.darts, goal)) };
  });
}

/** What each seat's last visit scored, a bust 0; a seat yet to throw has none. */
export function lastVisitPoints(rounds: readonly GameRound[]): ReadonlyMap<ParticipantId, number> {
  const last = new Map<ParticipantId, number>();
  for (const round of rounds) if (round.darts) last.set(round.darts.by, totalOf(round.scores, round.darts.by));
  return last;
}
