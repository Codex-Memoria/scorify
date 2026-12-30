import { describe, expect, it } from '@jest/globals';
import { cards, classic } from '@/theme/themes';
import { tintedFrame } from '@/ui/forms/optionFrame';

// `cards` differs from `classic` in every colour read here, so a frame that ignores its theme fails on one of the two.
describe.each([classic, cards])('option frames in $id', (theme) => {
  const { colors } = theme;

  it('tints a marked state, not a choice, in the selected tint', () => {
    expect(tintedFrame(theme, true)).toMatchObject({
      backgroundColor: colors.selectedTint,
      borderColor: colors.selected.bg,
      borderWidth: theme.border.thick,
    });
  });
});
