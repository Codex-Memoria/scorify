import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import {
  assertWritable,
  boxValues,
  canWrite,
  dieFaceOf,
  filledBoxes,
  isUpperBonusLost,
  isYamsBox,
  LOWER_BOXES,
  sheetTotal,
  sheetTotalWith,
  turnScore,
  UPPER_BOXES,
  YAMS_BOXES,
} from '@/domain/rulesets/yams/yams';
import type { GameRound, YamsBox } from '@/domain/game/types';
import { bySeat } from '@/test/seats';

const sheet = (entries: [YamsBox, number][]) => new Map<YamsBox, number>(entries);

describe('Yams sheet', () => {
  it('splits its boxes into the upper section, then the lower one', () => {
    expect([...UPPER_BOXES, ...LOWER_BOXES]).toEqual(YAMS_BOXES);
    expect(LOWER_BOXES[0]).toBe('threeKind');
  });

  it('names the boxes of the sheet and nothing else, Object property names included', () => {
    expect(isYamsBox('chance')).toBe(true);
    expect(['sevens', 'toString', 'constructor', 3].map(isYamsBox)).toEqual([false, false, false, false]);
  });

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

  it('writes only a free box with a value it can hold', () => {
    const filled = sheet([['yams', 50]]);
    expect(canWrite(filled, { box: 'yams', points: 50 })).toBe(false);
    expect(canWrite(filled, { box: 'fullHouse', points: 20 })).toBe(false);
    expect(canWrite(filled, { box: 'fullHouse', points: 0 })).toBe(true);
  });

  it('reads the boxes a player filled in earlier rounds', () => {
    const rounds: GameRound[] = [
      { index: 1, scores: bySeat({ a: 25 }), yams: bySeat({ a: { box: 'fullHouse', points: 25 } }) },
      { index: 2, scores: bySeat({ a: 4 }) },
      { index: 3, scores: bySeat({ a: 12 }), yams: bySeat({ a: { box: 'fours', points: 12 } }) },
    ];
    expect([...filledBoxes(rounds, toParticipantId('a'))]).toEqual([
      ['fullHouse', 25],
      ['fours', 12],
    ]);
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
    expect(sheetTotal(filled)).toEqual({ upper: 63, bonus: 35, total: 120 });
    filled.set('sixes', 12);
    expect(sheetTotal(filled)).toEqual({ upper: 57, bonus: 0, total: 79 });
  });

  it('counts this turn’s box once it is entered, and not before', () => {
    const filled = new Map<YamsBox, number>([['chance', 22]]);
    expect(sheetTotalWith(filled, undefined).total).toBe(22);
    expect(sheetTotalWith(filled, { box: 'fullHouse', points: 25 }).total).toBe(47);
    expect(filled.has('fullHouse')).toBe(false);
  });
});

describe('isUpperBonusLost', () => {
  const upTo62 = sheet([
    ['ones', 2],
    ['threes', 9],
    ['fours', 12],
    ['fives', 15],
    ['sixes', 24],
  ]);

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

  it('counts the box of this turn as filled', () => {
    expect(isUpperBonusLost(sheet([]), { box: 'sixes', points: 0 })).toBe(false);
    expect(isUpperBonusLost(sheet([['fives', 0]]), { box: 'sixes', points: 0 })).toBe(true);
  });

  it('loses the bonus once the free boxes fall short, before the section is full', () => {
    const acesLeft = sheet([
      ['twos', 4],
      ['threes', 6],
      ['fours', 8],
      ['fives', 10],
      ['sixes', 12],
    ]);
    expect(isUpperBonusLost(acesLeft)).toBe(true);
  });

  it('counts this turn’s box as written', () => {
    expect(isUpperBonusLost(upTo62)).toBe(false);
    expect(isUpperBonusLost(upTo62, { box: 'twos', points: 0 })).toBe(true);
    expect(isUpperBonusLost(upTo62, { box: 'twos', points: 2 })).toBe(false);
  });
});

describe('assertWritable', () => {
  const rounds = [{ index: 1, scores: { a: 50 }, yams: { a: { box: 'yams' as const, points: 50 } } }];

  it('accepts an entry in a free box with a value it holds', () => {
    expect(() => assertWritable(rounds, bySeat({ a: { box: 'fullHouse', points: 25 } }))).not.toThrow();
  });

  it('refuses a box already written or a value it cannot hold', () => {
    expect(() => assertWritable(rounds, bySeat({ a: { box: 'yams', points: 0 } }))).toThrow(/^Yams box yams of seat a refused$/);
    expect(() => assertWritable(rounds, bySeat({ b: { box: 'fullHouse', points: 20 } }))).toThrow(/^Yams box fullHouse of seat b refused$/);
  });
});
