import { traitsOf } from './calculators';
import type { ParticipantId } from './ids';
import type { Scored } from './scoring';
import { runningTotals, totalOf, totals } from './scoring';
import type { Rules, TargetEnd } from './types';

/** What reaching the target does to a game, worked out from its rounds alone (no state is stored). */

/** The last turn that follows a total reaching the target under `oneMoreRound`: who reached it, and who plays it. */
export interface FinalRound {
  readonly by: ParticipantId;
  /** The seats before `by` in playing order; those after it played their last turn in the round that reached the target. */
  readonly players: readonly ParticipantId[];
}

/** How the last round played stands to the target, for what a sheet says about it. */
export interface TargetState {
  /** Set while the next round is the last turn. */
  readonly finalRound?: FinalRound;
  /** Set when the round just played was the last turn, whether or not it ended the game. */
  readonly inFinalRound?: true;
  /** Set when the target stopped the game on the spot: the seats after the one that reached it did not play. */
  readonly immediate?: true;
}

/** Whether the target ends the game, who is at it, and the state the last round leaves. */
export interface TargetRun extends TargetState {
  readonly reachedBy: readonly ParticipantId[];
  readonly over: boolean;
}

type Stage = 'open' | 'lastTurn' | 'resumed';

/** Whether a game chooses what reaching its target does: a points game typed in free entry, whose calculator has no end of its own. */
export function canChooseTargetEnd(rules: Pick<Rules, 'targetScore' | 'calculator'>): boolean {
  return rules.targetScore !== undefined && traitsOf(rules).choosesTargetEnd;
}

/** What reaching the target does in these rules: the chosen end, `finishRound` by default. A game that cannot choose holds none (applicableRules). */
export function targetEndOf(rules: Pick<Rules, 'onTarget'>): TargetEnd {
  return rules.onTarget ?? 'finishRound';
}

/**
 * Whether the rounds played end the game on its target, and whether the next round, or the one
 * just played, is the last turn. `immediate` and `finishRound` end in the round that reaches the
 * target (every seat is typed in a round, so the two differ in what the sheet says, not in the data).
 */
export function targetRun(game: Scored & { readonly rulesSnapshot: Rules }): TargetRun {
  const rules = game.rulesSnapshot;
  const target = rules.targetScore;
  if (target === undefined) return { reachedBy: [], over: false };
  if (targetEndOf(rules) === 'oneMoreRound') return lastTurnRun(game, target);
  const reachedBy = seatsAt(
    game.participants.map((p) => p.id),
    totals(game),
    target
  );
  if (reachedBy.length === 0) return { reachedBy, over: false };
  return { reachedBy, over: true, ...(targetEndOf(rules) === 'immediate' ? { immediate: true } : {}) };
}

/** The rounds of a `oneMoreRound` game replayed one by one, their totals added as they go; the verdict is the last round's. */
function lastTurnRun(game: Scored, target: number): TargetRun {
  const seats = game.participants.map((p) => p.id);
  let stage: Stage = 'open';
  let run: TargetRun = { reachedBy: [], over: false };
  for (const sums of runningTotals(game)) {
    const next = afterRound(stage, seatsAt(seats, sums, target), seats);
    stage = next.stage;
    run = next.run;
  }
  return run;
}

/**
 * What one round brings under `oneMoreRound`, `reachedBy` being the seats at the target after it. The
 * first to reach it, in playing order, gives the others a last turn: the seats after it have played
 * theirs within the round, so none is left to play when it is the first seat. After a last turn
 * that leaves nobody at the target the game resumes, and the next total to reach it ends it on the spot.
 */
function afterRound(stage: Stage, reachedBy: readonly ParticipantId[], seats: readonly ParticipantId[]): { stage: Stage; run: TargetRun } {
  const [first] = reachedBy;
  const inFinalRound = stage === 'lastTurn' ? ({ inFinalRound: true } as const) : {};
  if (first === undefined) return { stage: stage === 'lastTurn' ? 'resumed' : stage, run: { reachedBy, over: false, ...inFinalRound } };
  if (stage === 'lastTurn') return { stage: 'resumed', run: { reachedBy, over: true, inFinalRound: true } };
  if (stage === 'resumed') return { stage: 'resumed', run: { reachedBy, over: true, immediate: true } };
  const players = seats.slice(0, seats.indexOf(first));
  if (players.length === 0) return { stage: 'resumed', run: { reachedBy, over: true } };
  return { stage: 'lastTurn', run: { reachedBy, over: false, finalRound: { by: first, players } } };
}

/** The seats at `target` once `sums` are added, in playing order. */
function seatsAt(seats: readonly ParticipantId[], sums: Readonly<Record<ParticipantId, number>>, target: number): ParticipantId[] {
  return seats.filter((id) => totalOf(sums, id) >= target);
}
