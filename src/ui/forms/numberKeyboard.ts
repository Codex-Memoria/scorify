import type { KeyboardTypeOptions } from 'react-native';
import { Platform } from 'react-native';

/**
 * Digits only, plus a minus sign when negatives are allowed. Android's numeric pad has the minus;
 * iOS has none on its number pads, so it needs the digits-and-punctuation keyboard instead.
 */
export function numberKeyboard(allowNegative: boolean): KeyboardTypeOptions {
  if (!allowNegative) return 'number-pad';
  return Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric';
}
