import { describe, expect, it } from '@jest/globals';
import { blend, contrastRatio, isDark, legibleOn, luminance, shownOver, strokeOn, withAlpha } from '@/theme/color';

describe('blend', () => {
  it('goes from the base colour at weight 0 to the other colour at weight 1', () => {
    expect(blend('#000000', '#ffffff', 0)).toBe('#000000');
    expect(blend('#000000', '#ffffff', 1)).toBe('#FFFFFF');
    expect(blend('#000000', '#FFFFFF', 0.5)).toBe('#808080');
  });

  it('rejects a colour that is not opaque #RRGGBB', () => {
    expect(() => blend('#FFF', '#000000', 0.5)).toThrow('#FFF');
    expect(() => blend('#000000', 'rgba(0,0,0,0.5)', 0.5)).toThrow('rgba(0,0,0,0.5)');
  });
});

describe('strokeOn', () => {
  it('keeps a colour that already stands out at 3:1', () => {
    expect(strokeOn('#3F73C4', '#FFFFFF', '#13283A')).toBe('#3F73C4');
  });

  it('moves a pale colour toward the ink just far enough to stand out at 3:1, keeping its hue', () => {
    const stroke = strokeOn('#F2C94C', '#FFFFFF', '#13283A');

    expect(contrastRatio(stroke, '#FFFFFF')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(blend('#F2C94C', '#13283A', 0.3), '#FFFFFF')).toBeLessThan(3);
    expect(stroke).not.toBe('#13283A');
  });

  it('falls back to the ink when no step toward it stands out', () => {
    expect(strokeOn('#808080', '#808080', '#808080')).toBe('#808080');
  });

  it('lightens toward a light ink on a dark card', () => {
    const stroke = strokeOn('#3A2A6B', '#1A1A1F', '#F2F2F2');

    expect(contrastRatio(stroke, '#1A1A1F')).toBeGreaterThanOrEqual(3);
    expect(luminance(stroke)).toBeGreaterThan(luminance('#3A2A6B'));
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

  it('tells dark colours from light ones', () => {
    expect(isDark('#2B2622')).toBe(true);
    expect(isDark('#F6F1E7')).toBe(false);
    // A mid-tone keeps light text, as the classic palette draws it.
    expect(isDark('#5A8F9E')).toBe(true);
  });
});

describe('legible text', () => {
  it('keeps the preferred text where it reads, and else takes white or black, whichever reads best', () => {
    expect(legibleOn('#2B2622', '#FFFDF8')).toBe('#FFFDF8');
    expect(legibleOn('#2BB3B0', '#FFFFFF')).toBe('#000000');
    expect(legibleOn('#7C1D1D', '#555555')).toBe('#FFFFFF');
  });

  it('reaches WCAG AA on any colour, mid-tones included', () => {
    for (const bg of ['#8E5CD9', '#777777', '#D55E00', '#2BB3B0', '#000000', '#FFFFFF']) {
      expect(contrastRatio(legibleOn(bg, bg), bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('measures a translucent colour as it shows over its background', () => {
    expect(shownOver('rgba(255,255,255,0.5)', '#000000')).toBe('#808080');
    expect(shownOver('#123456', '#FFFFFF')).toBe('#123456');
  });
});
