import { describe, expect, it } from '@jest/globals';
import {
  assertWritable,
  boxValues,
  dieFaceOf,
  extraYamsTotal,
  isUpperBonusLost,
  LOWER_BOXES,
  replayYamsRounds,
  sheetTotal,
  turnScore,
  UPPER_BOXES,
} from '@/domain/rulesets/yams/yams';
import type { GameRound, YamsBox } from '@/domain/game/types';
import { toParticipantId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';

const sheet = (entries: [YamsBox, number][]) => new Map<YamsBox, number>(entries);

describe('Yams sheet', () => {
  it('gives each upper box its die face and no face to a lower box', () => {
    expect(UPPER_BOXES.map(dieFaceOf)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(LOWER_BOXES.map(dieFaceOf)).toEqual(LOWER_BOXES.map(() => undefined));
  });

  it('offers the values each box can hold', () => {
    expect(boxValues('fours')).toEqual([0, 4, 8, 12, 16, 20]);
    expect(boxValues('fullHouse')).toEqual([0, 25]);
    expect(boxValues('chance')[1]).toBe(5);
    expect(boxValues('chance').at(-1)).toBe(30);
  });

  it('adds the 35 bonus on the turn the upper section reaches 63', () => {
    const upper = sheet([
      ['ones', 3],
      ['twos', 6],
      ['threes', 9],
      ['fours', 12],
      ['fives', 15],
    ]);
    expect(turnScore(upper, { box: 'sixes', points: 18 })).toBe(18 + 35);
    expect(turnScore(upper, { box: 'sixes', points: 12 })).toBe(12);
  });

  it('never gives the bonus twice, nor for the lower section', () => {
    const reached = sheet([
      ['sixes', 30],
      ['fives', 25],
      ['fours', 8],
    ]);
    expect(turnScore(reached, { box: 'threes', points: 9 })).toBe(9);
    expect(turnScore(sheet([['sixes', 30]]), { box: 'chance', points: 30 })).toBe(30);
  });
});

describe('one more Yams', () => {
  const ana = toParticipantId('ana');
  const extra = { box: 'chance', points: 25, isExtraYams: true } as const;
  const roundsWith = (yamsPoints: number): GameRound[] =>
    [{ box: 'yams', points: yamsPoints } as const, extra].map((entry, i) => ({ index: i + 1, scores: {}, yams: { [ana]: entry } }));

  it.each([
    ['earns 100 over a Yams box at 50', 50, 125, 100],
    ['earns nothing over a Yams box crossed out', 0, 25, 0],
  ])('%s', (_rule, yamsPoints, score, bonus) => {
    expect(replayYamsRounds(roundsWith(yamsPoints))[1]?.scores).toEqual({ [ana]: score });
    expect(extraYamsTotal(roundsWith(yamsPoints), ana)).toBe(bonus);
  });
});

describe('sheetTotal', () => {
  it('adds the upper bonus once the upper section reaches 63', () => {
    const filled = new Map<YamsBox, number>([
      ['ones', 3],
      ['twos', 6],
      ['threes', 9],
      ['fours', 12],
      ['fives', 15],
      ['sixes', 18],
      ['chance', 22],
    ]);
    expect(sheetTotal(filled)).toEqual({ upper: 63, bonus: 35, extraYams: 0, total: 120 });
    filled.set('sixes', 12);
    expect(sheetTotal(filled)).toEqual({ upper: 57, bonus: 0, extraYams: 0, total: 79 });
  });
});

describe('isUpperBonusLost', () => {
  it('keeps the bonus open while five dice in each free box can reach 63', () => {
    const sixesLeft = sheet([
      ['ones', 3],
      ['twos', 6],
      ['threes', 6],
      ['fours', 8],
      ['fives', 10],
    ]);
    expect(isUpperBonusLost(sixesLeft)).toBe(false);
  });
});

describe('assertWritable', () => {
  const rounds = [{ index: 1, scores: { a: 50 }, yams: { a: { box: 'yams' as const, points: 50 } } }];

  it('refuses a box already written or a value it cannot hold', () => {
    expect(() => assertWritable(rounds, bySeat({ a: { box: 'yams', points: 0 } }))).toThrow(/^Yams box yams of seat a refused$/);
    expect(() => assertWritable(rounds, bySeat({ b: { box: 'fullHouse', points: 20 } }))).toThrow(/^Yams box fullHouse of seat b refused$/);
  });
});
