import type { ParticipantId } from '@/domain/game/ids';

/**
 * The finish order counting: a game is one round, in which the seats are placed in the order they
 * finish and each place is worth ranking points. Pure functions: the placed groups in, the round's
 * scores out, and back.
 */

/** The seats placed so far, best place first; the seats of one group are tied and share a place. */
export type FinishOrder = readonly (readonly ParticipantId[])[];

/** The place of group `index`: one more than the seats placed before it, so a tie leaves the next place free (1, 2, 2, 4). */
export function placeOfGroup(order: FinishOrder, index: number): number {
  return 1 + order.slice(0, index).reduce((placed, group) => placed + group.length, 0);
}

/** The seats of `seatIds` not placed yet, in table order. */
export function seatsStillPlaying(seatIds: readonly ParticipantId[], order: FinishOrder): ParticipantId[] {
  const placed = new Set(order.flat());
  return seatIds.filter((id) => !placed.has(id));
}

/** Whether every seat of `seatIds` is placed: only then can the game end. */
export function isOrderComplete(seatIds: readonly ParticipantId[], order: FinishOrder): boolean {
  return seatsStillPlaying(seatIds, order).length === 0;
}

/** `order` with `seat` placed after the last group, or in it when `tied`; as it is when the seat is placed already. */
export function placeSeat(order: FinishOrder, seat: ParticipantId, tied: boolean): FinishOrder {
  if (order.flat().includes(seat)) return order;
  const last = order.at(-1);
  if (!tied || last === undefined) return [...order, [seat]];
  return [...order.slice(0, -1), [...last, seat]];
}

/** `order` without `seat`, the seats after it moving up; a group left empty goes. */
export function unplaceSeat(order: FinishOrder, seat: ParticipantId): FinishOrder {
  return order.map((group) => group.filter((id) => id !== seat)).filter((group) => group.length > 0);
}

/**
 * The round's scores for a complete order: N − place for each of the N seats, so that places 1, 2, 2, 4
 * give 3, 2, 2, 0. Throws for an order that places a seat twice, a stranger or not every seat: the
 * sheet only validates a complete order, so another is a bug.
 */
export function finishOrderScores(seatIds: readonly ParticipantId[], order: FinishOrder): Record<ParticipantId, number> {
  const placed = order.flat();
  const known = new Set(seatIds);
  if (placed.length !== seatIds.length || new Set(placed).size !== placed.length || placed.some((id) => !known.has(id))) {
    throw new Error('A finish order places every seat once');
  }
  return Object.fromEntries(order.flatMap((group, index) => group.map((id) => [id, seatIds.length - placeOfGroup(order, index)])));
}

/**
 * The order a round's `scores` stand for, the seats with the same score tied: the inverse of
 * {@link finishOrderScores}. A seat without a score is left unplaced.
 */
export function finishOrderOf(seatIds: readonly ParticipantId[], scores: Readonly<Record<ParticipantId, number>>): FinishOrder {
  const byScore = new Map<number, ParticipantId[]>();
  for (const id of seatIds) {
    const score = scores[id];
    if (score !== undefined) byScore.set(score, [...(byScore.get(score) ?? []), id]);
  }
  return [...byScore.entries()].sort(([a], [b]) => b - a).map(([, group]) => group);
}
