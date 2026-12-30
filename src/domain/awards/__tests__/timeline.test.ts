import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { buildTimeline, totalAt } from '@/domain/awards/timeline';
import { toParticipantId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';

const timeline = buildTimeline({
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: toParticipantId('a'), guestName: 'A', color: 0 },
    { id: toParticipantId('b'), guestName: 'B', color: 1 },
  ],
  rounds: [
    { index: 1, scores: bySeat({ a: 5, b: 10 }) },
    { index: 2, scores: bySeat({ a: 20, b: 0 }) },
  ],
});

describe('timeline', () => {
  it('throws on a seat outside the game', () => {
    expect(() => totalAt(timeline, 0, toParticipantId('z'))).toThrow('Seat z is not ranked after round 1');
  });
});
