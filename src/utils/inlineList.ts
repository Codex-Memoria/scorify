/** The no-break space (U+00A0), which keeps its neighbours on one line. */
const NO_BREAK_SPACE = '\xa0';

/** Sets « · » apart from the text before it without breaking the line there: a line can only end after the dot. */
export const INLINE_SEPARATOR = `${NO_BREAK_SPACE}· `;

/**
 * The parts of a line of facts, « 2–8 joueurs · 30 min », each held together by no-break spaces so a
 * count never splits across lines. The result is for display; a screen reader label keeps plain spaces.
 */
export function inlineList(parts: readonly string[]): string {
  return parts.map((part) => part.replaceAll(' ', NO_BREAK_SPACE)).join(INLINE_SEPARATOR);
}
