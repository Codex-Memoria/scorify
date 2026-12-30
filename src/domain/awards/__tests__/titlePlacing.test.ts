import { describe, expect, it } from '@jest/globals';
import { titleTimeline } from '@/domain/awards/awardTitles';
import { meetsPlace, placingOf } from '@/domain/awards/titlePlacing';
import type { Placing } from '@/domain/awards/titlePlacing';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { bySeat } from '@/test/seats';

/** A one-round game of guests `a`, `b`… with these totals, and the place of seat `id` in it. */
function placeIn(totals: readonly number[], id: string): Placing {
  const seats = totals.map((_, i) => String.fromCharCode(97 + i));
  const game: FinishedGame = {
    id: toGameId('g'),
    templateId: null,
    name: 'Test',
    rulesSnapshot: QUICK_RULES,
    participants: seats.map((seat, color) => ({ id: toParticipantId(seat), guestName: seat, color })),
    rounds: [{ index: 1, scores: bySeat(Object.fromEntries(seats.map((seat, i) => [seat, totals[i] ?? 0]))) }],
    status: 'finished',
    endReason: 'manual',
    startedAt: 0,
    endedAt: 0,
  };
  return placingOf(titleTimeline(game, new Map()), toParticipantId(id));
}

describe('placingOf', () => {
  it('says whether the seat is alone on its rank', () => {
    expect(placeIn([9, 8, 8, 1], 'b').isAlone).toBe(false);
    expect(placeIn([9, 8, 8, 1], 'a').isAlone).toBe(true);
  });

  it('finds the seat just above the last place', () => {
    expect(placeIn([9, 8, 7, 1], 'c').isAboveLast).toBe(true);
    expect(placeIn([9, 8, 7, 1], 'b').isAboveLast).toBe(false);
    expect(placeIn([9, 8, 7, 1], 'd').isAboveLast).toBe(false);
  });
});

describe('meetsPlace', () => {
  const third: Placing = { rank: 3, seats: 4, band: 'podium', isAlone: true, isAboveLast: true };

  it('asks for the table size, the rank and being alone or tied on it', () => {
    expect(meetsPlace({ minSeats: 4 }, third)).toBe(true);
    expect(meetsPlace({ minSeats: 5 }, third)).toBe(false);
    expect(meetsPlace({ rank: 3 }, third)).toBe(true);
    expect(meetsPlace({ rank: 2 }, third)).toBe(false);
    expect(meetsPlace({ isAlone: true }, third)).toBe(true);
    expect(meetsPlace({ isAlone: false }, third)).toBe(false);
  });
});
