import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import { winnerSpots } from '@/features/play/utils/winnerSpots';

/** The ranking of guests `p0`, `p1`… after one round, the first score going to the first seat. */
function rowsOf(...scores: readonly number[]) {
  const participants = scores.map((_, i) => ({ id: toParticipantId(`p${i}`), guestName: `P${i}`, color: i }));
  const round = { index: 1, scores: Object.fromEntries(participants.map((p, i) => [p.id, scores[i] ?? 0])) };
  return ranking({ participants, rounds: [round], rulesSnapshot: QUICK_RULES });
}

describe('winnerSpots', () => {
  it.each([
    [1, 5],
    [5, 1],
  ])('lights the middle step for the sole winner of two seats, scoring %i and %i', (first, second) => {
    expect(winnerSpots(rowsOf(first, second))).toEqual([0.5]);
  });

  it('lights the middle and the left steps for a tie for first of two seats', () => {
    expect(winnerSpots(rowsOf(3, 3))).toEqual([0.5, 0.2]);
  });

  it('lights the middle step for the winner of three seats', () => {
    expect(winnerSpots(rowsOf(9, 5, 1))).toEqual([0.5]);
  });

  it.each([
    [
      [9, 9, 1],
      [0.5, 0.2],
    ],
    [
      [9, 9, 9],
      [0.5, 0.2, 0.8],
    ],
  ])('lights every podium step a shared first place stands on, scoring %j', (scores, spots) => {
    expect(winnerSpots(rowsOf(...scores))).toEqual(spots);
  });
});
