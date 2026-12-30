import { describe, expect, it } from '@jest/globals';
import { segmentStateOf } from '@/features/round-entry/utils/segmentState';

/** The states of a row of `count` segments with `goals` in. */
function rowOf(goals: number, count: number): string[] {
  return Array.from({ length: count }, (_, index) => segmentStateOf(index, goals, count));
}

describe('segmentStateOf', () => {
  it('fills the segments from the left, one goal each', () => {
    expect(rowOf(2, 4)).toEqual(['filled', 'filled', 'empty', 'empty']);
  });

  it('inverts the segments passed a third time, then puts a dot of the colour on them, then fills them again', () => {
    expect([rowOf(9, 4)[0], rowOf(13, 4)[0], rowOf(17, 4)[0]]).toEqual(['inverse', 'inverseDot', 'filled']);
  });
});
