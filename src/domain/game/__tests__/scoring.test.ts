import { describe, expect, it } from '@jest/globals';
import {
  clampScore,
  leadGap,
  leaderOf,
  QUICK_RULES,
  quickSteps,
  rankTotals,
  ranking,
  roundBalance,
  scoresForSeat,
  scoreStepOf,
  totalOf,
  validateScore,
  withNextRound,
} from '@/domain/game/scoring';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { aGame } from '@/test/aGame';
import { aSavedMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
import { bySeat, seatIds } from '@/test/seats';

describe('ranking', () => {
  it('ranks the others by the win condition behind a decided winner', () => {
    const { participants } = aGame();
    const sums = { a: 10, b: 30, c: 20 };
    const r = rankTotals(participants, { sums, last: undefined, rules: { winCondition: 'lowest' }, winner: toParticipantId('b') });

    expect(r.map((x) => [x.participant.id, x.rank])).toEqual([
      ['b', 1],
      ['a', 2],
      ['c', 3],
    ]);
  });

  it('shows 0 for a seat left out of the last round', () => {
    const r = ranking(aGame({ rounds: [{ a: 1 }] }));

    expect(r.map((x) => [x.participant.id, x.lastRound])).toEqual([
      ['a', 1],
      ['b', 0],
      ['c', 0],
    ]);
  });
});

describe('leaderOf', () => {
  it('gives the leading seat, none before the first round', () => {
    const played = aGame({ rounds: [{ a: 3, b: 9, c: 1 }], id: toGameId('played') });
    const fresh = aGame({ id: toGameId('fresh') });

    expect(leaderOf(played)?.id).toBe('b');
    expect(leaderOf(fresh)).toBeUndefined();
  });
});

describe('roundBalance', () => {
  const ids = seatIds('a', 'b', 'c');

  it('counts an invalid entry as zero', () => {
    expect(roundBalance(ids, { scores: bySeat({ a: null, b: 50, c: 0 }), entered: new Set(seatIds('a', 'b')), total: 250 })).toEqual({
      auto: { participantId: 'c', value: 200 },
    });
  });
});

describe('totalOf', () => {
  it('throws for a seat the totals do not hold', () => {
    expect(() => totalOf({}, toParticipantId('a'))).toThrow('No total for seat a');
  });
});

describe('validateScore', () => {
  it.each([
    [0, false, null],
    [-5, true, null],
    [-5, false, 'negative'],
    [1.5, true, 'notInteger'],
    [-1.5, false, 'notInteger'],
  ] as const)('reads %d with negatives allowed %s as %s', (value, allowNegative, expected) => {
    expect(validateScore(value, { allowNegative })).toBe(expected);
  });
});

describe('quickSteps', () => {
  it('scales with the game step', () => {
    expect(quickSteps(1)).toEqual([1, 5, 10]);
    expect(quickSteps(100)).toEqual([100, 500, 1000]);
  });
});

describe('withNextRound', () => {
  it('adds the scores as the next round, numbered after the others', () => {
    const rounds = [{ index: 1, scores: { a: 3 } }];
    expect(withNextRound({ rounds }, bySeat({ a: 5 })).rounds).toEqual([...rounds, { index: 2, scores: { a: 5 } }]);
    expect(rounds).toHaveLength(1);
  });
});

describe('score steps and bounds', () => {
  it('moves by the game’s step, never less than one point', () => {
    expect(scoreStepOf({ scoreStep: 100 })).toBe(100);
    expect(scoreStepOf({ scoreStep: 0.5 })).toBe(1);
  });

  it('raises a negative score to 0 unless the game allows it', () => {
    expect(clampScore(-5, { allowNegative: false })).toBe(0);
    expect(clampScore(-5, { allowNegative: true })).toBe(-5);
  });
});

describe('leadGap', () => {
  const highest = QUICK_RULES;
  const lowest = { winCondition: 'lowest' } as const;

  it('counts the gap in points when the lowest total wins', () => {
    const rows = ranking(aGame({ rounds: [{ a: 10, b: 25, c: 12 }], rules: lowest }));

    expect(rows.map((row) => leadGap(rows, row, lowest))).toEqual([
      { side: 'ahead', points: 2 },
      { side: 'behind', points: 2 },
      { side: 'behind', points: 15 },
    ]);
  });

  it('gives no lead to places shared at the top', () => {
    const rows = ranking(aGame({ rounds: [{ a: 10, b: 10, c: 4 }] }));

    expect(rows.map((row) => leadGap(rows, row, highest))).toEqual([undefined, undefined, { side: 'behind', points: 6 }]);
  });

  it('quotes no gap where the winner decided by the rules holds fewer points than a seat behind it', () => {
    const miss = molkkyThrow;
    const game = aSavedMolkkyGame([miss('a'), miss('a'), miss('a'), molkkyThrow('a', 7)], [{}, {}, {}, { a: 7 }], ['a', 'b']);
    const rows = ranking(game);

    expect(rows.map((row) => [row.participant.id, row.total, row.rank])).toEqual([
      ['b', 0, 1],
      ['a', 7, 2],
    ]);
    expect(rows.map((row) => leadGap(rows, row, game.rulesSnapshot))).toEqual([undefined, undefined]);
  });
});

describe('scoresForSeat', () => {
  const [a, b] = [toParticipantId('a'), toParticipantId('b')];

  it('gives every seat 0 when the scorer is not a seat', () => {
    expect(scoresForSeat([a, b], toParticipantId('x'), 1)).toEqual({ a: 0, b: 0 });
  });
});
