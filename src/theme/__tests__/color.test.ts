import { describe, expect, it } from '@jest/globals';
import { contrastRatio, legibleOn, luminance, strokeOn, withAlpha } from '@/theme/color';

describe('strokeOn', () => {
  it('falls back to the ink when no step toward it stands out', () => {
    expect(strokeOn('#808080', '#808080', '#808080')).toBe('#808080');
  });
});

describe('withAlpha', () => {
  it('appends the opacity as a hex byte', () => {
    expect(withAlpha('#2B2622', 0.35)).toBe('#2B262259');
    expect(withAlpha('#2b2622', 0)).toBe('#2B262200');
    expect(withAlpha('#2B2622', 1)).toBe('#2B2622FF');
  });

  it('rejects translucent or short colours and opacities outside 0–1', () => {
    expect(() => withAlpha('#2B262280', 0.5)).toThrow('#2B262280');
    expect(() => withAlpha('#FFF', 0.5)).toThrow('#FFF');
    expect(() => withAlpha('#FFFFFF', 1.5)).toThrow('1.5');
    expect(() => withAlpha('#FFFFFF', Number.NaN)).toThrow('NaN');
  });
});

describe('contrast', () => {
  it('measures WCAG 2 luminance and contrast', () => {
    expect(luminance('#000000')).toBe(0);
    expect(luminance('#FFFFFF')).toBeCloseTo(1);
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(contrastRatio('#777777', '#777777')).toBe(1);
  });
});

describe('legible text', () => {
  it('keeps the preferred text where it reads, and else takes white or black, whichever reads best', () => {
    expect(legibleOn('#2B2622', '#FFFDF8')).toBe('#FFFDF8');
    expect(legibleOn('#2BB3B0', '#FFFFFF')).toBe('#000000');
    expect(legibleOn('#7C1D1D', '#555555')).toBe('#FFFFFF');
  });
});
