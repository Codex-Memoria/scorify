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
  it('lights the middle step for the winner of three seats', () => {
    expect(winnerSpots(rowsOf(9, 5, 1))).toEqual([0.5]);
  });
});
