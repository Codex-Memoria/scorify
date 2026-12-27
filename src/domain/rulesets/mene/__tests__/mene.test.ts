import { describe, expect, it } from '@jest/globals';
import { MENE_MAX } from '@/domain/rulesets/mene/mene';

describe('MENE_MAX', () => {
  it('allows six points a mène at pétanque and eight at palet', () => {
    expect(MENE_MAX).toEqual({ petanque: 6, palet: 8 });
  });
});
