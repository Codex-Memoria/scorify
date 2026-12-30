import { describe, expect, it } from '@jest/globals';
import { themeCardLayout } from '@/features/settings/utils/themeCardLayout';
import type { TextScale } from '@/ui/layout/useTextScale';
import { themes } from '@/theme/themes';

const { classic } = themes;

describe('theme card layout', () => {
  it.each<TextScale>(['large', 'largest'])('sets the miniature above the text, which keeps its own height, at the %s tier', (scale) => {
    const layout = themeCardLayout(classic, scale);

    expect(layout.stacked).toBe(true);
    expect(layout.frame).toMatchObject({ flexDirection: 'column', alignItems: 'stretch' });
    // In a column `flex` would size the text by the card's height.
    expect(layout.text.flex).toBeUndefined();
  });
});
