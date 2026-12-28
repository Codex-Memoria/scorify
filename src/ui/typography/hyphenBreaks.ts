import { Platform } from 'react-native';
import type { TextProps } from 'react-native';

type HyphenBreakInput = Pick<TextProps, 'children' | 'accessibilityLabel' | 'aria-label'>;

/** Invisible, and a line break opportunity in every line breaker. */
export const ZERO_WIDTH_SPACE = String.fromCharCode(0x200b);

/** A hyphen between two letters: digits stay together, as in « 3-2 » and « -5 ». */
const HYPHEN_BETWEEN_LETTERS = /(\p{L})-(?=\p{L})/gu;

/** Adds a break opportunity after each hyphen between two letters, for display only. */
export function breakAfterHyphens(text: string): string {
  return text.replace(HYPHEN_BETWEEN_LETTERS, `$1-${ZERO_WIDTH_SPACE}`);
}

/**
 * The props to override on a text so Android wraps after its hyphens: its line breaker only offers that
 * break through automatic hyphenation, which React Native turns off. The original string stays the spoken label.
 */
export function androidHyphenBreaks({
  children,
  accessibilityLabel,
  'aria-label': ariaLabel,
}: Readonly<HyphenBreakInput>): Pick<TextProps, 'children' | 'accessibilityLabel'> {
  if (Platform.OS !== 'android' || typeof children !== 'string') return {};
  const broken = breakAfterHyphens(children);
  if (broken === children) return {};
  const labelled = accessibilityLabel !== undefined || ariaLabel !== undefined;
  return labelled ? { children: broken } : { children: broken, accessibilityLabel: children };
}
