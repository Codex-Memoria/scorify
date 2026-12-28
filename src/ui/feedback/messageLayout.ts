import type { Theme } from '@/theme/theme.types';
import { lineHeightOf, pointsOf } from '@/ui/typography/textSize';

/** The text size of a dialog's message, shared by its text and by the room reserved for it. */
export const MESSAGE_SIZE = 'callout';

/** How many lines of its message a dialog always shows, so a warning is never scrolled out of sight by a tall title. */
export const MIN_MESSAGE_LINES = 2;

/**
 * The height a dialog's scrolling message keeps when the panel is full: its first lines, at the
 * phone's text size, and no more than the message holds (a short one leaves no blank space).
 * @param contentHeightPt - The measured height of the whole message; 0 until it has been laid out.
 */
export function messageMinHeightPt(th: Theme, { fontScale, contentHeightPt }: Readonly<{ fontScale: number; contentHeightPt: number }>): number {
  const linePt = lineHeightOf(pointsOf(th, MESSAGE_SIZE), 'relaxed') * fontScale;
  return Math.min(MIN_MESSAGE_LINES * linePt, contentHeightPt);
}
