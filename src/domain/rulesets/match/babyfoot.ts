import type { ParticipantId } from '@/domain/game/ids';
import type { BabyfootVariants } from '@/domain/game/types';

/**
 * Baby-foot counted event by event, with the bar rules a game can switch on: the demi (a goal shot
 * from the midfield rods) and the gamelle (a ball that goes into the goal and comes back out).
 * Pure functions; the competition rules are the default.
 */

/** What happened: `side` scored a goal or a demi, or suffered a gamelle (the shot was the other side's). */
export interface BabyfootEvent {
  readonly kind: 'goal' | 'demi' | 'gamelle';
  readonly side: ParticipantId;
}

/** A baby-foot match in progress, kept while the sheet is closed: its events and the goals to win. */
export interface BabyfootDraft {
  readonly events: readonly BabyfootEvent[];
  readonly length: number;
}

/**
 * What a demi is worth. `goal`: a goal like any other (competition). `pending`: it scores nothing and
 * adds a point in suspense, the next goal of either side taking them all with its own. `penalized`:
 * the other side gets a point and the scorer loses one.
 */
export type DemiRule = 'goal' | 'pending' | 'penalized';

/** The rules a match is played with. */
export interface BabyfootRules {
  readonly demi: DemiRule;
  /** With `pending`: a side's demi right after its own demi hands the points in suspense to the other side. */
  readonly repeatedDemiToOpponent: boolean;
  /** A gamelle costs the side that suffers it a point; without it a gamelle is worth nothing. */
  readonly gamelle: boolean;
}

/** The federation's rules: every goal counts 1, wherever it is shot from. */
export const COMPETITION_RULES: BabyfootRules = { demi: 'goal', repeatedDemiToOpponent: false, gamelle: false };

/** The rules of a game from its variants, each one left out keeping the federation's rule. */
export function babyfootRulesOf(variants: Readonly<BabyfootVariants> | undefined): BabyfootRules {
  return {
    demi: variants?.demi ?? COMPETITION_RULES.demi,
    repeatedDemiToOpponent: variants?.repeatedDemi ?? COMPETITION_RULES.repeatedDemiToOpponent,
    gamelle: variants?.gamelle ?? COMPETITION_RULES.gamelle,
  };
}

/** A match read from its events. */
export interface BabyfootMatch {
  /** The points of each side; a side never goes below 0. */
  readonly score: Readonly<Record<ParticipantId, number>>;
  /** Points in suspense, which no side has yet: the next goal takes them. */
  readonly pending: number;
  /** The first side at `target` or more, after which the later events are not read. */
  readonly winnerId?: ParticipantId;
}

interface MatchState {
  readonly score: Readonly<Record<ParticipantId, number>>;
  readonly pending: number;
  readonly last?: BabyfootEvent;
}

/** The match as played by `events`, in order, between the two sides `ids`, first to `target` points. */
export function babyfootMatch(
  events: readonly BabyfootEvent[],
  ids: readonly ParticipantId[],
  target: number,
  rules: Readonly<BabyfootRules>
): BabyfootMatch {
  let state: MatchState = { score: Object.fromEntries(ids.map((id) => [id, 0])), pending: 0 };
  for (const event of events) {
    if (!ids.includes(event.side)) throw new Error(`Unknown side ${event.side} in a baby-foot event`);
    state = applyEvent(state, event, ids, rules);
    const winnerId = ids.find((id) => (state.score[id] ?? 0) >= target);
    if (winnerId !== undefined) return { score: state.score, pending: state.pending, winnerId };
  }
  return { score: state.score, pending: state.pending };
}

/** `draft` with `event` after the others; as it is once a side has won. */
export function withEvent(
  draft: Readonly<BabyfootDraft>,
  event: BabyfootEvent,
  { ids, rules }: { readonly ids: readonly ParticipantId[]; readonly rules: Readonly<BabyfootRules> }
): BabyfootDraft {
  const { winnerId } = babyfootMatch(draft.events, ids, draft.length, rules);

  return winnerId === undefined ? { ...draft, events: [...draft.events, event] } : draft;
}

/** The event list without its last event: the last one entered, by mistake or not, taken back. */
export function withoutLastEvent(events: readonly BabyfootEvent[]): BabyfootEvent[] {
  return events.slice(0, -1);
}

function applyEvent(state: MatchState, event: BabyfootEvent, ids: readonly ParticipantId[], rules: Readonly<BabyfootRules>): MatchState {
  const { kind, side } = event;
  if (kind === 'gamelle') return rules.gamelle ? { ...state, score: addPoints(state.score, side, -1), last: event } : state;
  if (kind === 'goal' || rules.demi === 'goal') return takePending(state, side, event);
  const other = opponentOf(ids, side);
  if (rules.demi === 'penalized') return { ...state, score: addPoints(addPoints(state.score, other, 1), side, -1), last: event };
  const inPlay = state.pending + 1;
  if (rules.repeatedDemiToOpponent && state.last?.kind === 'demi' && state.last.side === side) {
    return { score: addPoints(state.score, other, inPlay), pending: 0, last: event };
  }
  return { ...state, pending: inPlay, last: event };
}

/** A goal: one point for `side`, and every point in suspense with it. */
function takePending(state: MatchState, side: ParticipantId, event: BabyfootEvent): MatchState {
  return { score: addPoints(state.score, side, 1 + state.pending), pending: 0, last: event };
}

function addPoints(score: Readonly<Record<ParticipantId, number>>, side: ParticipantId, points: number): Record<ParticipantId, number> {
  return { ...score, [side]: Math.max(0, (score[side] ?? 0) + points) };
}

/** The other side of a match between two sides; a rule that needs it with any other count is a bug, so it throws. */
function opponentOf(ids: readonly ParticipantId[], side: ParticipantId): ParticipantId {
  const other = ids.length === 2 ? ids.find((id) => id !== side) : undefined;
  if (other === undefined) throw new Error('A demi rule needs exactly two sides');
  return other;
}
