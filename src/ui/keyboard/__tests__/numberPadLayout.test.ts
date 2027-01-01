import { describe, expect, it } from '@jest/globals';
import { SIZE } from '@/theme/scale';
import { numberPadLayoutOf } from '@/ui/keyboard/numberPadLayout';

const layoutOf = (width: number, height: number, digitPt = 24) => numberPadLayoutOf({ width, height }, { touchPt: SIZE.touch, digitPt });

describe('numberPadLayoutOf', () => {
  it.each([
    ['the smallest phone', 320, 640, 48],
    ['a common phone', 360, 780, 52],
    ['a large phone', 440, 956, 56],
    ['a tablet on its side', 1280, 800, 53],
  ])('gives %s four rows of keys at its size', (_, width, height, keyHeightPt) => {
    expect(layoutOf(width, height)).toMatchObject({ isLow: false, keyHeightPt });
  });

  it.each([
    ['a split phone', 411, 420],
    ['a folded phone', 360, 374],
    ['a small tablet on its side', 960, 600],
  ])('gives %s two rows of the smallest keys', (_, width, height) => {
    expect(layoutOf(width, height)).toMatchObject({ isLow: true, keyHeightPt: SIZE.touch });
  });

  it.each([
    ['four rows', 320, 640],
    ['two rows', 411, 420],
  ])('makes the keys of %s taller for the digits of a text twice as large', (_, width, height) => {
    expect(layoutOf(width, height, 48)).toMatchObject({ keyHeightPt: 60 });
  });
});
