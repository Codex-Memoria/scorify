import type { ViewStyle } from 'react-native';
import type { Theme } from '@/theme/theme.types';

/** The row of the « create a game » choice: its badge and its label. */
export function choiceRow(th: Theme): ViewStyle {
  return {
    flexDirection: 'row',
    alignItems: 'center',
    gap: th.space.lg,
    paddingVertical: th.space.md,
    paddingHorizontal: th.space.xs,
  };
}

/** The square badge at the start of the « create a game » row. */
export function choiceBadge(th: Theme): ViewStyle {
  return { width: th.size.control, height: th.size.control, borderRadius: th.radius.card, alignItems: 'center', justifyContent: 'center' };
}
