import type { ViewStyle } from 'react-native';
import type { Theme } from '@/theme/theme.types';

/** The line under each row of a list, except the last one. */
export function rowDivider(th: Theme, last: boolean): ViewStyle {
  return last ? {} : { borderBottomWidth: 1, borderBottomColor: th.colors.border };
}
