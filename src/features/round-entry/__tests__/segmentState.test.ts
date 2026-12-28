import { describe, expect, it } from '@jest/globals';
import { segmentStateOf } from '@/features/round-entry/utils/segmentState';

/** The states of a row of `count` segments with `goals` in. */
function rowOf(goals: number, count: number): string[] {
  return Array.from({ length: count }, (_, index) => segmentStateOf(index, goals, count));
}

describe('segmentStateOf', () => {
  it('leaves every segment empty before the first goal', () => {
    expect(rowOf(0, 3)).toEqual(['empty', 'empty', 'empty']);
  });

  it('fills the segments from the left, one goal each', () => {
    expect(rowOf(2, 4)).toEqual(['filled', 'filled', 'empty', 'empty']);
  });

  it('puts a dot on the segments passed a second time, the others staying filled', () => {
    expect(rowOf(6, 4)).toEqual(['filledDot', 'filledDot', 'filled', 'filled']);
  });

  it('inverts the segments passed a third time, then puts a dot of the colour on them, then fills them again', () => {
    expect([rowOf(9, 4)[0], rowOf(13, 4)[0], rowOf(17, 4)[0]]).toEqual(['inverse', 'inverseDot', 'filled']);
  });

  it('leaves a full row filled, with no dot yet', () => {
    expect(rowOf(4, 4)).toEqual(['filled', 'filled', 'filled', 'filled']);
  });
});
