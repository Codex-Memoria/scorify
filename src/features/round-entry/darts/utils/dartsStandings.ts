import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { totalOf } from '@/domain/game/scoring';
import type { Participant } from '@/domain/game/types';
import type { DartsState } from '@/domain/rulesets/darts/dartsState';
import type { Dict } from '@/i18n';

/** A player's line in the standings: what is left and scored last, and for the thrower what the visit would leave. */
export interface DartsRow {
  readonly seat: Participant;
  readonly name: string;
  /** « Au lancer » for the thrower, « Gagne la partie » for the winner, else « dernière volée 60 ». */
  readonly detail: string | undefined;
  /** Whether the detail says where the player stands, rather than what they scored. */
  readonly isDetailStrong: boolean;
  readonly remaining: number;
  /** The thrower's score once the darts in count, while they take points off. */
  readonly after: number | undefined;
  readonly isThrowing: boolean;
  /** The row as a screen reader reads it: « Camille, reste 501, Au lancer, 441 après cette volée ». */
  readonly a11y: string;
  /** The player in the one-line standings: « Léa 217 (60) », and as it is read. */
  readonly line: string;
  readonly lineA11y: string;
}

/** What the standings rows are worked out from. */
export interface StandingsInput {
  readonly tr: Dict;
  readonly state: DartsState;
  readonly nameOf: NameOf;
  readonly lastPoints: ReadonlyMap<ParticipantId, number>;
  /** The visit being thrown, none once the game has a winner. */
  readonly throwing: { readonly thrower: Participant; readonly points: number } | undefined;
}

/** The player's line in the standings, as it is shown and as it is read. */
export function rowOf(seat: Participant, { tr, state, nameOf, lastPoints, throwing }: StandingsInput): DartsRow {
  const name = nameOf(seat);
  const remaining = totalOf(state.remaining, seat.id);
  const isThrowing = throwing?.thrower.id === seat.id;
  const after = isThrowing && throwing.points > 0 ? remaining - throwing.points : undefined;
  const last = lastPoints.get(seat.id);
  const standing = standingOf(tr, state, { seat, isThrowing });
  const lastText = last === undefined ? undefined : tr.darts.lastVisit(last);
  const detail = standing ?? lastText;
  const spoken = tr.darts.standingA11y(name, remaining);
  return {
    seat,
    name,
    detail,
    isDetailStrong: standing !== undefined,
    remaining,
    after,
    isThrowing,
    a11y: [spoken, detail, after === undefined ? undefined : tr.darts.afterA11y(after)].filter(Boolean).join(', '),
    line: last === undefined ? tr.darts.standing(name, remaining) : tr.darts.standingWithLast(name, remaining, last),
    lineA11y: [spoken, lastText].filter(Boolean).join(', '),
  };
}

/** « Gagne la partie » for the winner, « Au lancer » for the thrower; none for the others. */
function standingOf(
  tr: Dict,
  state: DartsState,
  { seat, isThrowing }: { readonly seat: Participant; readonly isThrowing: boolean }
): string | undefined {
  if (state.winnerId === seat.id) return tr.darts.wins;
  return isThrowing ? tr.darts.throwing : undefined;
}
