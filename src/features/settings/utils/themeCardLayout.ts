import type { ViewStyle } from 'react-native';
import type { Theme } from '@/theme/theme.types';
import type { TextScale } from '@/ui/layout/useTextScale';

/** The styles of a theme card and of the « more themes » placeholder: the frame, and the column of text beside or under the miniature. */
export interface ThemeCardLayout {
  readonly frame: ViewStyle;
  readonly text: ViewStyle;
  /** Whether the miniature sits above the text. */
  readonly stacked: boolean;
}

/**
 * The layout shared by a theme's card and the « more themes » placeholder, with corners a little rounder
 * than a settings card's to frame the square miniature. Beside the miniature the text takes the width left
 * and wraps there; from the large tier the miniature goes above the text, which then has the card's
 * whole width, so no word breaks (decision 0014).
 */
export function themeCardLayout(th: Theme, scale: TextScale): ThemeCardLayout {
  const stacked = scale !== 'regular';
  return {
    stacked,
    frame: {
      flexDirection: stacked ? 'column' : 'row',
      alignItems: stacked ? 'stretch' : 'center',
      gap: th.space.lg,
      padding: th.space.md,
      borderRadius: th.radius.cardLarge,
      borderWidth: th.border.thick,
    },
    // In a column `flex` would size the text by the card's height, which is the text's own.
    text: stacked ? {} : { flex: 1 },
  };
}
