import { describe, expect, it } from '@jest/globals';
import { SHEET_LINE_KEYS } from '@/domain/game/sheetLines';
import { zoneFill } from '@/features/round-entry/lines/utils/zoneFill';
import { contrastRatio } from '@/theme/color';
import { themeList } from '@/theme/themes';

/** WCAG 1.4.3 for text. */
const AA_TEXT = 4.5;

describe('zoneFill', () => {
  it.each(themeList.map((theme) => [theme.id, theme] as const))('keeps the names readable on every line’s colour in %s', (_id, theme) => {
    const faint = SHEET_LINE_KEYS.filter((id) => contrastRatio(theme.colors.text, zoneFill(theme, id)) < AA_TEXT);

    expect(faint).toEqual([]);
  });
});
