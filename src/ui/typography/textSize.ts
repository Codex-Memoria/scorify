import { LEADING, TRACKING } from '@/theme/scale';
import type { TextSize } from '@/theme/scale';
import type { Theme } from '@/theme/theme.types';

/** The points of `size`: its role's step in the type scale, or the points it names outside the scale. */
export function pointsOf(th: Theme, size: TextSize): number {
  return typeof size === 'string' ? th.type[size] : size.pt;
}

/** How far apart a text's lines are set: a step of LEADING. */
export type Leading = keyof typeof LEADING;

/** The line height of a text of `pt` points set at `leading`, in whole points. */
export function lineHeightOf(pt: number, leading: Leading): number {
  return Math.round(pt * LEADING[leading]);
}

/** The letter spacing of a text of `pt` points tracked at `tracking`. */
export function trackingOf(pt: number, tracking: keyof typeof TRACKING): number {
  return pt * TRACKING[tracking];
}
