import { describe, expect, it } from '@jest/globals';
import {
  addToTotal,
  canChooseQuickButtons,
  canFloorTotals,
  clampScore,
  defaultTarget,
  hasQuickButtonsByDefault,
  leadGap,
  leaderOf,
  leaders,
  QUICK_RULES,
  quickSteps,
  rankTotals,
  ranking,
  roundBalance,
  runningTotals,
  scoresForSeat,
  scoreStepOf,
  totalOf,
  totals,
  validateScore,
  withNextRound,
} from '@/domain/game/scoring';
import { checkEnd } from '@/domain/game/endConditions';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { aGame } from '@/test/aGame';
import { aMolkkyGame, aSavedMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
import { bySeat, seatIds } from '@/test/seats';

describe('totals', () => {
  it('sums every round per participant', () => {
    const g = aGame({
      rounds: [
        { a: 10, b: 5, c: 0 },
        { a: -3, b: 5, c: 2 },
      ],
    });
    expect(totals(g)).toEqual({ a: 7, b: 10, c: 2 });
  });

  it('starts at zero without rounds', () => {
    expect(totals(aGame())).toEqual({ a: 0, b: 0, c: 0 });
  });

  it('lets a total go below zero without the floor', () => {
    const g = aGame({ rounds: [{ a: 300 }, { a: -500 }, { a: 100 }] });
    expect(totals(g)).toMatchObject({ a: -100 });
  });

  it('brings a total back to zero when a round would take it below, then adds the next round to that zero', () => {
    const g = aGame({ rounds: [{ a: 300 }, { a: -500 }, { a: 100 }], rules: { floorAtZero: true } });
    expect(totals(g)).toMatchObject({ a: 100 });
  });

  it('keeps a total at zero through several rounds that take points off', () => {
    const g = aGame({ rounds: [{ a: 100 }, { a: -200 }, { a: -50 }, { a: 30 }], rules: { floorAtZero: true } });
    expect(totals(g)).toMatchObject({ a: 30 });
  });

  it('floors each seat on its own', () => {
    const g = aGame({ rounds: [{ a: 100, b: -100, c: 50 }], rules: { floorAtZero: true } });
    expect(totals(g)).toEqual({ a: 100, b: 0, c: 50 });
  });
});

describe('runningTotals', () => {
  it('lists every seat total after each round, floored', () => {
    const g = aGame({
      rounds: [
        { a: 300, b: 100 },
        { a: -500, b: 100 },
        { a: 100, b: -50 },
      ],
      rules: { floorAtZero: true },
    });
    expect(runningTotals(g)).toEqual([
      { a: 300, b: 100, c: 0 },
      { a: 0, b: 200, c: 0 },
      { a: 100, b: 150, c: 0 },
    ]);
  });

  it('lists nothing before the first round', () => {
    expect(runningTotals(aGame())).toEqual([]);
  });
});

describe('addToTotal', () => {
  it('adds points, and floors the result at zero only under the rule', () => {
    expect(addToTotal(300, -500, { floorAtZero: true })).toBe(0);
    expect(addToTotal(300, -500, {})).toBe(-200);
    expect(addToTotal(300, -100, { floorAtZero: true })).toBe(200);
  });
});

describe('canFloorTotals', () => {
  it('holds for free entry with negative scores only', () => {
    expect(canFloorTotals({ allowNegative: true })).toBe(true);
    expect(canFloorTotals({ allowNegative: false })).toBe(false);
    expect(canFloorTotals({ allowNegative: true, calculator: 'skyjo' })).toBe(false);
  });
});

describe('ranking', () => {
  it('sorts by highest total by default', () => {
    const r = ranking(aGame({ rounds: [{ a: 10, b: 30, c: 20 }] }));
    expect(r.map((x) => x.participant.id)).toEqual(['b', 'c', 'a']);
    expect(r.map((x) => x.rank)).toEqual([1, 2, 3]);
  });

  it('sorts by lowest total when lowest wins', () => {
    const r = ranking(aGame({ rounds: [{ a: 10, b: 30, c: 20 }], rules: { winCondition: 'lowest' } }));
    expect(r.map((x) => x.participant.id)).toEqual(['a', 'c', 'b']);
  });

  it('gives tied totals the same rank and skips the next one', () => {
    const r = ranking(aGame({ rounds: [{ a: 10, b: 10, c: 5 }] }));
    expect(r.map((x) => x.rank)).toEqual([1, 1, 3]);
  });

  it('puts the decided winner first whatever its total, the others ranking on theirs behind it', () => {
    const { participants } = aGame();
    const sums = { a: 10, b: 30, c: 30 };
    const r = rankTotals(participants, { sums, last: undefined, rules: QUICK_RULES, winner: toParticipantId('a') });

    expect(r.map((x) => [x.participant.id, x.total, x.rank])).toEqual([
      ['a', 10, 1],
      ['b', 30, 2],
      ['c', 30, 2],
    ]);
  });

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

  it('ranks on floored totals: a seat that fell below zero ties with one that is at zero', () => {
    const r = ranking(aGame({ rounds: [{ a: 100, b: -500, c: 0 }], rules: { floorAtZero: true } }));
    expect(r.map((x) => [x.participant.id, x.total, x.rank])).toEqual([
      ['a', 100, 1],
      ['b', 0, 2],
      ['c', 0, 2],
    ]);
  });

  it('exposes the last round points', () => {
    const r = ranking(
      aGame({
        rounds: [
          { a: 1, b: 2, c: 3 },
          { a: 4, b: 5, c: 6 },
        ],
      })
    );
    expect(r.find((x) => x.participant.id === 'a')?.lastRound).toBe(4);
  });

  it('has no last round before the first one', () => {
    expect(ranking(aGame()).map((x) => x.lastRound)).toEqual([null, null, null]);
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

describe('ranking of a Mölkky game ended by its last player in', () => {
  const miss = molkkyThrow;
  // Thrown in turn, a player put out is back to 0 and a survivor still at 0 never scored: every total is 0.
  const pair = aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], ['a', 'b']);
  const table = aMolkkyGame([miss('a'), miss('b'), miss('c'), miss('a'), miss('b'), miss('c'), miss('a'), miss('b')]);
  // A saved game can hold the points of a throw made after the exit; a replay gives that throw none.
  const outWithPoints = aSavedMolkkyGame([miss('a'), miss('a'), miss('a'), molkkyThrow('a', 7)], [{}, {}, {}, { a: 7 }], ['a', 'b']);
  const outAheadOfTheSurvivor = aSavedMolkkyGame(
    [miss('a'), miss('b'), miss('a'), miss('b'), molkkyThrow('b', 2), miss('a'), miss('b'), molkkyThrow('a', 7)],
    [{}, {}, {}, {}, { b: 2 }, {}, {}, { a: 7 }],
    ['a', 'b']
  );

  it('is a game the rules end with the survivor at 0, as the others', () => {
    expect(checkEnd(pair)).toMatchObject({ ended: true, reason: 'lastStanding', reachedBy: ['b'] });
    expect(Object.values(totals(pair))).toEqual([0, 0]);
  });

  it('scores no point to a player put out that throws again, so the survivor and the player out tie at 0', () => {
    const replayed = aMolkkyGame([miss('a'), miss('a'), miss('a'), molkkyThrow('a', 7)], ['a', 'b']);

    expect(totals(replayed)).toEqual({ a: 0, b: 0 });
    expect(ranking(replayed).map((row) => [row.participant.id, row.rank])).toEqual([
      ['b', 1],
      ['a', 2],
    ]);
  });

  it('ranks the last player in first, ahead of a player put out that holds points', () => {
    expect(checkEnd(outWithPoints)).toMatchObject({ ended: true, reason: 'lastStanding', reachedBy: ['b'] });
    expect(totals(outWithPoints)).toEqual({ a: 7, b: 0 });
    expect(ranking(outWithPoints).map((row) => [row.participant.id, row.total, row.rank])).toEqual([
      ['b', 0, 1],
      ['a', 7, 2],
    ]);
    expect(leaders(outWithPoints).map((row) => row.participant.id)).toEqual(['b']);
  });

  it('ranks the last player in first although it holds fewer points than a player put out', () => {
    expect(checkEnd(outAheadOfTheSurvivor)).toMatchObject({ ended: true, reason: 'lastStanding', reachedBy: ['b'] });
    expect(ranking(outAheadOfTheSurvivor).map((row) => [row.participant.id, row.total, row.rank])).toEqual([
      ['b', 2, 1],
      ['a', 7, 2],
    ]);
    expect(leaderOf(outAheadOfTheSurvivor)?.id).toBe('b');
  });

  it('ranks the last player in first, whatever the seating order', () => {
    expect(ranking(pair).map((row) => [row.participant.id, row.rank])).toEqual([
      ['b', 1],
      ['a', 2],
    ]);
    expect(leaders(pair).map((row) => row.participant.id)).toEqual(['b']);
    expect(leaderOf(pair)?.id).toBe('b');
  });

  it('ranks the players put out behind it, sharing the place their totals share', () => {
    expect(ranking(table).map((row) => [row.participant.id, row.rank])).toEqual([
      ['c', 1],
      ['a', 2],
      ['b', 2],
    ]);
  });

  it('ranks on the totals while two players are still in', () => {
    const going = aMolkkyGame([miss('a'), miss('b'), miss('c'), miss('a'), miss('b'), miss('c'), miss('a')]);

    expect(ranking(going).map((row) => row.rank)).toEqual([1, 1, 1]);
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

  it('does nothing without a round total', () => {
    expect(roundBalance(ids, { scores: bySeat({ a: 10 }), entered: new Set(seatIds('a')), total: undefined })).toEqual({});
  });

  it('deduces the last player once the others are entered (Papayoo 250)', () => {
    expect(roundBalance(ids, { scores: bySeat({ a: 120, b: 90, c: 0 }), entered: new Set(seatIds('a', 'b')), total: 250 })).toEqual({
      auto: { participantId: 'c', value: 40 },
    });
  });

  it('balances zero-sum games with negatives (Tarot)', () => {
    expect(roundBalance(ids, { scores: bySeat({ a: 60, b: -30, c: 0 }), entered: new Set(seatIds('a', 'b')), total: 0 })).toEqual({
      auto: { participantId: 'c', value: -30 },
    });
  });

  it('says what is left while several players are missing', () => {
    expect(roundBalance(ids, { scores: bySeat({ a: 100, b: 0, c: 0 }), entered: new Set(seatIds('a')), total: 250 })).toEqual({ remaining: 150 });
  });

  it('reports the gap when everyone was entered by hand, without blocking', () => {
    expect(roundBalance(ids, { scores: bySeat({ a: 100, b: 100, c: 70 }), entered: new Set(ids), total: 250 })).toEqual({ gap: 20 });
    expect(roundBalance(ids, { scores: bySeat({ a: 100, b: 100, c: 50 }), entered: new Set(ids), total: 250 })).toEqual({ gap: 0 });
  });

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

describe('hasQuickButtonsByDefault', () => {
  it('offers the quick buttons from a step above 1, where scores build by packets', () => {
    expect(hasQuickButtonsByDefault(1)).toBe(false);
    expect(hasQuickButtonsByDefault(10)).toBe(true);
    expect(hasQuickButtonsByDefault(100)).toBe(true);
  });

  it('is what a quick game, at a step of 1, starts with', () => {
    expect(QUICK_RULES.quickButtons).toBe(hasQuickButtonsByDefault(QUICK_RULES.scoreStep));
  });
});

describe('canChooseQuickButtons', () => {
  it('holds for free entry and for calculators that have a field, not for Manille, whose bar is its entry', () => {
    expect(canChooseQuickButtons({})).toBe(true);
    expect(canChooseQuickButtons({ calculator: 'skyjo' })).toBe(true);
    expect(canChooseQuickButtons({ calculator: 'manille' })).toBe(false);
  });
});

describe('defaultTarget', () => {
  it('offers a low target when the lowest total wins', () => {
    expect(defaultTarget('lowest')).toBe(100);
    expect(defaultTarget('highest')).toBe(1000);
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

  it('measures each seat behind the first, and the sole leader ahead of the second', () => {
    const rows = ranking(aGame({ rounds: [{ a: 30, b: 24, c: 10 }] }));

    expect(rows.map((row) => leadGap(rows, row, highest))).toEqual([
      { side: 'ahead', points: 6 },
      { side: 'behind', points: 6 },
      { side: 'behind', points: 20 },
    ]);
  });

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

  it('quotes no gap between places on the same total, a decided winner at 0 included', () => {
    const rows = ranking(aMolkkyGame([molkkyThrow('a'), molkkyThrow('b'), molkkyThrow('a'), molkkyThrow('b'), molkkyThrow('a')], ['a', 'b']));

    expect(rows.map((row) => row.rank)).toEqual([1, 2]);
    expect(rows.map((row) => leadGap(rows, row, highest))).toEqual([undefined, undefined]);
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
  const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];

  it('gives the points to the scoring seat and 0 to the others', () => {
    expect(scoresForSeat([a, b, c], b, 3)).toEqual({ a: 0, b: 3, c: 0 });
  });

  it('gives every seat 0 when the scorer is not a seat', () => {
    expect(scoresForSeat([a, b], toParticipantId('x'), 1)).toEqual({ a: 0, b: 0 });
  });
});
