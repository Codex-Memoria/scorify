import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { buildTimeline, rankAt, totalAt } from '@/domain/awards/timeline';
import { toParticipantId } from '@/domain/game/ids';
import { aMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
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
  it('reads a seat’s rank and running total after each round', () => {
    expect([rankAt(timeline, 0, toParticipantId('a')), totalAt(timeline, 0, toParticipantId('a'))]).toEqual([2, 5]);
    expect([rankAt(timeline, 1, toParticipantId('a')), totalAt(timeline, 1, toParticipantId('a'))]).toEqual([1, 25]);
  });

  it('follows floored totals round after round, and ranks on them', () => {
    const floored = buildTimeline({
      rulesSnapshot: { ...QUICK_RULES, floorAtZero: true },
      participants: [
        { id: toParticipantId('a'), guestName: 'A', color: 0 },
        { id: toParticipantId('b'), guestName: 'B', color: 1 },
      ],
      rounds: [
        { index: 1, scores: bySeat({ a: 300, b: 100 }) },
        { index: 2, scores: bySeat({ a: -500, b: 0 }) },
        { index: 3, scores: bySeat({ a: 100, b: -50 }) },
      ],
    });

    expect([1, 2].map((round) => totalAt(floored, round, toParticipantId('a')))).toEqual([0, 100]);
    // Summed raw, a would end at -100 behind b's 50; floored it ends at 100 and leads.
    expect(rankAt(floored, 2, toParticipantId('a'))).toBe(1);
  });

  it('ranks the last Mölkky player in first after the last round, the earlier rounds on their totals', () => {
    const miss = molkkyThrow;
    const [a, b] = [toParticipantId('a'), toParticipantId('b')];
    const t = buildTimeline(aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], ['a', 'b']));

    expect([0, 1, 2, 3].map((round) => [rankAt(t, round, a), rankAt(t, round, b)])).toEqual([
      [1, 1],
      [1, 1],
      [1, 1],
      [1, 1],
    ]);
    expect([rankAt(t, 4, a), rankAt(t, 4, b)]).toEqual([2, 1]);
  });

  it('throws on a seat outside the game', () => {
    expect(() => totalAt(timeline, 0, toParticipantId('z'))).toThrow('Seat z is not ranked after round 1');
  });
});
