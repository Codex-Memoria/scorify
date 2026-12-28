import { describe, expect, it } from '@jest/globals';
import { classic } from '@/theme/themes';
import { lineHeightOf, pointsOf, trackingOf } from '@/ui/typography/textSize';

describe('pointsOf', () => {
  it('reads a role from the theme’s type scale', () => {
    expect(pointsOf(classic, 'callout')).toBe(classic.type.callout);
  });

  it('takes the points a size names outside the scale', () => {
    expect(pointsOf(classic, { pt: 9 })).toBe(9);
  });
});

describe('lineHeightOf', () => {
  it('sets the line at its share of the text size, in whole points', () => {
    expect(lineHeightOf(10, 'relaxed')).toBe(15);
    expect(lineHeightOf(15, 'snug')).toBe(16);
  });
});

describe('trackingOf', () => {
  it('tightens large text and spreads capitals as a share of the text size', () => {
    expect(trackingOf(20, 'tight')).toBeCloseTo(-0.4);
    expect(trackingOf(10, 'caps')).toBeCloseTo(1);
  });
});
