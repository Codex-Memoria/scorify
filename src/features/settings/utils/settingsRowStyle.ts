import type { ViewStyle } from 'react-native';
import type { Theme } from '@/theme/theme.types';

/** The minimum height of a settings row (link, action, language, version), above the 48 pt touch target. */
const ROW_MIN_HEIGHT_PT = 52;

/** A settings row: an icon or a title on the left, a value or a chevron on the right. */
export function settingsRowStyle(th: Theme): ViewStyle {
  return {
    flexDirection: 'row',
    alignItems: 'center',
    gap: th.space.md,
    minHeight: ROW_MIN_HEIGHT_PT,
    paddingVertical: th.space.md,
    paddingHorizontal: th.space.lg,
  };
}
