import { describe, expect, it } from '@jest/globals';
import { trackingOf } from '@/ui/typography/textSize';

describe('trackingOf', () => {
  it('tightens large text and spreads capitals as a share of the text size', () => {
    expect(trackingOf(20, 'tight')).toBeCloseTo(-0.4);
    expect(trackingOf(10, 'caps')).toBeCloseTo(1);
  });
});
