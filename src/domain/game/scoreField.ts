import { parseHalfPoints, parseScore } from '@/lib/parseNumber';

/** Typed scores in their fields: how one reads, whether it needs room, and card points kept within a deal's total. */

/** How a typed score reads in its field: unreadable, negative, worth noticing, or plain. */
export type ScoreFieldTone = 'invalid' | 'negative' | 'marked' | 'plain';

/** `value` is the parsed text, null when unreadable; `marked` is set while focused or crossing the target. */
export function scoreFieldTone(value: number | null, marked: boolean): ScoreFieldTone {
  if (value === null) return 'invalid';
  if (value < 0) return 'negative';
  return marked || value !== 0 ? 'marked' : 'plain';
}

/** From this magnitude a score field leaves its compact width and takes the room between its buttons. */
const FLEXIBLE_FROM = 8000;

/** Whether a score field grows to fit `value`, the parsed text (null when unreadable, which stays compact). */
export function isFlexibleScore(value: number | null): boolean {
  return value !== null && Math.abs(value) >= FLEXIBLE_FROM;
}

/** The typed points as a number between 0 and `max` (0 while the field is empty or unreadable); `halves` reads 40,5. */
export function clampPoints(text: string, max: number, { halves = false }: { readonly halves?: boolean } = {}): number {
  return Math.min(max, Math.max(0, (halves ? parseHalfPoints(text) : parseScore(text)) ?? 0));
}
