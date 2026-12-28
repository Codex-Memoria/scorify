import { describe, expect, it } from '@jest/globals';
import { footerPaddingBottom } from '@/ui/layout/footerPaddingBottom';

const bar = { ownPt: 4, homeIndicatorPt: 34, keyboardClearancePt: 14, tabBarRestPt: undefined };

describe('footerPaddingBottom', () => {
  it('adds the home indicator to the bar own step while the keyboard is down', () => {
    expect(footerPaddingBottom({ ...bar, keyboardCovers: false })).toBe(38);
  });

  it('drops the home indicator and keeps the clearance when the keyboard covers and the own step is smaller', () => {
    expect(footerPaddingBottom({ ...bar, keyboardCovers: true })).toBe(14);
  });

  it('keeps the own step when it is larger than the clearance', () => {
    expect(footerPaddingBottom({ ...bar, ownPt: 20, keyboardCovers: true })).toBe(20);
  });

  it('leaves the space the bar keeps on the tab bar, with no home indicator, while the keyboard is down', () => {
    expect(footerPaddingBottom({ ...bar, tabBarRestPt: 16, keyboardCovers: false })).toBe(16);
  });

  it('keeps the same clearance above the keyboard on the tab bar as anywhere', () => {
    expect(footerPaddingBottom({ ...bar, tabBarRestPt: 16, keyboardCovers: true })).toBe(14);
  });
});
