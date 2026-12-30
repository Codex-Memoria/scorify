import { describe, expect, it } from '@jest/globals';
import { BRAND_PALETTE, symbolInk } from '@/ui/brand/symbolGeometry';

describe('symbolInk', () => {
  it('refuses a colour the palette lacks', () => {
    expect(() => symbolInk(BRAND_PALETTE, 'purple')).toThrow('The Scorify symbol has no colour named purple.');
  });
});
