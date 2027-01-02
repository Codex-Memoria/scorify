import { dartsGoal } from '@/domain/rulesets/darts/darts';
import { dartsState, dartsVisits, visitsEach } from '@/domain/rulesets/darts/dartsState';
import { molkkyStateOf } from '@/domain/rulesets/molkky/molkky';
import { isFinishOrder } from './counting';
import type { Scored } from './scoring';
import { totalOf, totals, withNextRound } from './scoring';
import type { TargetState } from './targetEnd';
import { targetRun } from './targetEnd';
import type { Calculator, EndReason, Game, Rules } from './types';
import type { ParticipantId } from './ids';

/** When a game ends (target, round limit, final scoring) and when to warn it is near. */

/**
 * Whether the rounds end the game, and why; with the participants who reached the target, if any,
 * and the last turn the target gives (targetEnd.ts).
 */
export type EndCheck = (
  | { readonly ended: true; readonly reason: Exclude<EndReason, 'manual'>; readonly reachedBy: readonly ParticipantId[] }
  | { readonly ended: false; readonly reachedBy: readonly ParticipantId[] }
) &
  TargetState;

type RulesGame = Scored & { readonly rulesSnapshot: Rules };

/**
 * The target counts once any total reaches it: `>=` for highest-wins games (Mille Sabords),
 * and also `>=` for lowest-wins games where the target is a losing threshold (Skyjo 100). Every
 * round scores every seat, so the round in which a total reaches it is always complete; what it
 * does to the game (stop, finish the round, give a last turn) is the game's own rule (targetRun).
 */
export function checkEnd(game: RulesGame): EndCheck {
  const { reachedBy, over, finalRound, ...state } = targetRun(game);
  if (over) return { ended: true, reason: 'target', reachedBy, ...state };
  const end = endBesideTarget(game, reachedBy);
  return { ...end, ...state, ...(finalRound && !end.ended ? { finalRound } : {}) };
}

/** The ends other than the target, `reachedBy` being the seats at the target the game goes on past. */
function endBesideTarget(game: RulesGame, reachedBy: readonly ParticipantId[]): EndCheck {
  const rules = game.rulesSnapshot;
  const own = rules.calculator === undefined ? undefined : OWN_ENDS[rules.calculator](game, reachedBy);
  if (own) return own;

  // The finish order is one round: the table places every seat in it, and that ends the game.
  if (isFinishOrder(rules) && game.rounds.length >= 1) {
    return { ended: true, reason: 'finishOrder', reachedBy };
  }

  if (rules.finalScoring && game.rounds.length >= 1) {
    return { ended: true, reason: 'final', reachedBy };
  }

  if (rules.maxRounds !== undefined && game.rounds.length >= rules.maxRounds) {
    return { ended: true, reason: 'maxRounds', reachedBy };
  }

  return { ended: false, reachedBy };
}

/** The end a calculator brings of its own, undefined when the game goes on to the ends every calculator shares. */
type OwnEnd = (game: RulesGame, reachedBy: readonly ParticipantId[]) => EndCheck | undefined;

const none: OwnEnd = () => undefined;

/** Mölkky ends at exactly its target, 50 when the game sets none, with the last player still in, or once every player in has thrown as often as the round limit; nothing else ends it. */
const molkkyEnd: OwnEnd = (game, reachedBy) => {
  const { winnerId, wonBy, turnsEach } = molkkyStateOf(game);
  if (winnerId && wonBy) return { ended: true, reason: wonBy, reachedBy: [winnerId] };
  const limit = game.rulesSnapshot.maxRounds;

  // A round being one throw, the shared limit would leave some players a turn short.
  return limit !== undefined && turnsEach >= limit ? { ended: true, reason: 'maxRounds', reachedBy } : { ended: false, reachedBy };
};

/** Darts end on a finish at exactly 0, from 501 when the game sets no target, or once every seat has thrown its visits; nothing else ends them. */
const dartsEnd: OwnEnd = (game, reachedBy) => {
  const ids = game.participants.map((p) => p.id);
  const visits = dartsVisits(game.rounds);
  const { winnerId } = dartsState(ids, visits, dartsGoal(game.rulesSnapshot));
  if (winnerId) return { ended: true, reason: 'target', reachedBy: [winnerId] };
  const limit = game.rulesSnapshot.darts?.visits;
  if (limit !== undefined && visitsEach(ids, visits) >= limit) return { ended: true, reason: 'maxRounds', reachedBy: [] };
  // A round being one visit, the round limit would stop a turn half thrown.
  return { ended: false, reachedBy };
};

/** Each calculator's own end; not in the traits, which would then import the rules of darts and Mölkky, themselves importing game/scoring. */
const OWN_ENDS: Readonly<Record<Calculator, OwnEnd>> = {
  tarot: none,
  belote: none,
  coinche: none,
  milleBornes: none,
  uno: none,
  unoFlip: none,
  skyjo: none,
  hearts: none,
  manille: none,
  klaverjas: none,
  skat: none,
  doppelkopf: none,
  yams: none,
  wins: none,
  finishOrder: none,
  petanque: none,
  palet: none,
  babyfoot: none,
  pingPong: none,
  perPoint: none,
  molkky: molkkyEnd,
  darts: dartsEnd,
};

/** What checkEnd would say once `scores` is validated as the next round. */
export function previewEnd(game: Readonly<Game>, scores: Readonly<Record<ParticipantId, number>>): EndCheck {
  return checkEnd(withNextRound(game, scores));
}

/** The seat closest to the target and the points it still needs to reach it. */
export interface ApproachAlert {
  readonly participantId: ParticipantId;
  readonly remaining: number;
}

/** The share of the target within which the closest seat is warned. */
const APPROACH_RATIO = 0.2;

/**
 * Warns when the closest player is within APPROACH_RATIO of the target (and has not reached it yet).
 */
export function approachAlert(game: Game): ApproachAlert | null {
  const target = game.rulesSnapshot.targetScore;
  if (target === undefined || target <= 0) return null;

  const sums = totals(game);
  let best: ApproachAlert | null = null;
  for (const p of game.participants) {
    const remaining = target - totalOf(sums, p.id);
    if (remaining > 0 && remaining <= target * APPROACH_RATIO && (!best || remaining < best.remaining)) {
      best = { participantId: p.id, remaining };
    }
  }
  return best;
}
