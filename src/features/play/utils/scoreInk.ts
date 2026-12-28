import type { Theme } from '@/theme/theme.types';

/** The colour of a total or a score read beside others: red for a negative figure only, as on the table. */
export function scoreInk(th: Theme, value: number): string {
  return value < 0 ? th.colors.danger : th.colors.text;
}
