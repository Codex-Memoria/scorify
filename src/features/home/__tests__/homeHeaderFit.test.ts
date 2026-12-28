import { describe, expect, it } from '@jest/globals';
import type { HeaderWidths } from '@/features/home/utils/homeHeaderFit';
import { homeHeaderFit } from '@/features/home/utils/homeHeaderFit';

const CLEARANCE_PT = 16;
// Logo and clearance 116, worded settings 80: the word needs 196.
const widths: HeaderWidths = { rowPt: 196, logoPt: 100, wordedSettingsPt: 80 };

describe('home header fit', () => {
  it('keeps the settings word when the row holds the logo, the clearance and the word exactly', () => {
    expect(homeHeaderFit(widths, CLEARANCE_PT)).toBe('word');
  });

  it('keeps the settings word in a roomier row', () => {
    expect(homeHeaderFit({ ...widths, rowPt: 360 }, CLEARANCE_PT)).toBe('word');
  });

  it('draws an icon when the row is one point short of the word', () => {
    expect(homeHeaderFit({ ...widths, rowPt: 195 }, CLEARANCE_PT)).toBe('icon');
  });

  it('counts the clearance', () => {
    expect(homeHeaderFit(widths, CLEARANCE_PT + 1)).toBe('icon');
  });

  it('draws an icon until every part is measured', () => {
    expect(homeHeaderFit({ ...widths, rowPt: undefined }, CLEARANCE_PT)).toBe('icon');
    expect(homeHeaderFit({ ...widths, logoPt: undefined }, CLEARANCE_PT)).toBe('icon');
    expect(homeHeaderFit({ ...widths, wordedSettingsPt: undefined }, CLEARANCE_PT)).toBe('icon');
  });
});
