import { describe, expect, it } from '@jest/globals';
import { cards, classic } from '@/theme/themes';
import { optionFrame, tintedFrame } from '@/ui/forms/optionFrame';

// `cards` differs from `classic` in every colour read here, so a frame that ignores its theme fails on one of the two.
describe.each([classic, cards])('option frames in $id', (theme) => {
  const { colors } = theme;

  it('fills a chosen option with the chosen-option fill and its ink', () => {
    const look = optionFrame(theme, true);

    expect(look.frame).toMatchObject({ backgroundColor: colors.selected.bg, borderColor: colors.selected.bg, borderWidth: theme.border.thick });
    expect(look.ink).toBe(colors.selected.fg);
  });

  it('leaves an option not chosen on the card, its text in its usual colours', () => {
    const look = optionFrame(theme, false);

    expect(look.frame).toMatchObject({ backgroundColor: colors.surface, borderColor: colors.inputBorder, borderWidth: 1 });
    expect(look.ink).toBeUndefined();
  });

  it('tints a marked state, not a choice, in the selected tint', () => {
    expect(tintedFrame(theme, true)).toMatchObject({
      backgroundColor: colors.selectedTint,
      borderColor: colors.selected.bg,
      borderWidth: theme.border.thick,
    });
  });

  it('leaves an unmarked state on the card', () => {
    expect(tintedFrame(theme, false)).toMatchObject({ backgroundColor: colors.surface, borderColor: colors.inputBorder, borderWidth: 1 });
  });
});
