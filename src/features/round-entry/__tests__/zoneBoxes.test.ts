import { describe, expect, it } from '@jest/globals';
import { boxRows, isBesideName } from '@/features/round-entry/lines/utils/zoneBoxes';

const WIDE = { isNarrow: false, isStacked: false };
const STACKED = { isNarrow: false, isStacked: true };
const NARROW = { isNarrow: true, isStacked: false };
const rowSizes = (count: number, room: typeof WIDE) => boxRows(Array.from({ length: count }), room).map((row) => row.length);

describe('isBesideName', () => {
  it('sets one or two boxes beside the name where there is room', () => {
    expect([1, 2, 3].map((count) => isBesideName(count, WIDE))).toEqual([true, true, false]);
    expect([STACKED, NARROW].map((room) => isBesideName(1, room))).toEqual([false, false]);
  });
});

describe('boxRows', () => {
  it.each([
    ['one box a row in half a sheet', 8, NARROW, [1, 1, 1, 1, 1, 1, 1, 1]],
    ['four across the sheet', 8, WIDE, [4, 4]],
    ['two under a large text', 8, STACKED, [2, 2, 2, 2]],
    ['threes by three', 9, STACKED, [3, 3, 3]],
    ['a pair on one row', 2, STACKED, [2]],
  ])('lays %s', (_name, count, room, expected) => {
    expect(rowSizes(count, room)).toEqual(expected);
  });
});
