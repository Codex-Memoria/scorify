import { describe, expect, it } from '@jest/globals';
import { themeCardLayout } from '@/features/settings/utils/themeCardLayout';
import type { TextScale } from '@/ui/layout/useTextScale';
import { themes } from '@/theme/themes';

const { classic } = themes;

describe('theme card layout', () => {
  it('sets the miniature beside the text, which takes the width left, at the regular tier', () => {
    const layout = themeCardLayout(classic, 'regular');

    expect(layout.stacked).toBe(false);
    expect(layout.frame).toMatchObject({ flexDirection: 'row', alignItems: 'center' });
    expect(layout.text).toEqual({ flex: 1 });
  });

  it.each<TextScale>(['large', 'largest'])('sets the miniature above the text, which keeps its own height, at the %s tier', (scale) => {
    const layout = themeCardLayout(classic, scale);

    expect(layout.stacked).toBe(true);
    expect(layout.frame).toMatchObject({ flexDirection: 'column', alignItems: 'stretch' });
    // In a column `flex` would size the text by the card's height.
    expect(layout.text.flex).toBeUndefined();
  });

  it.each<TextScale>(['regular', 'large', 'largest'])('frames the card by the theme at the %s tier', (scale) => {
    expect(themeCardLayout(classic, scale).frame).toMatchObject({
      gap: classic.space.lg,
      padding: classic.space.md,
      borderRadius: classic.radius.cardLarge,
      borderWidth: classic.border.thick,
    });
  });
});
