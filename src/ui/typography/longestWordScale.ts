/** A display-face character's width in em: 0.45 to 0.63 on average in the long words of the app's titles, by theme. */
const CHARACTER_EM = 0.62;

/** How far a title of `pt` points can grow before its longest word is wider than `widthPt` and breaks in two; never under ×1. */
export function longestWordScale(text: string, pt: number, widthPt: number): number {
  const longest = Math.max(...text.split(/[\s-]+/).map((word) => word.length));

  return charactersScale(longest, pt, widthPt);
}

/** How far a text of `count` characters set at `pt` points can grow on one line of `widthPt`; never under ×1. */
export function charactersScale(count: number, pt: number, widthPt: number): number {
  return Math.max(1, widthPt / (Math.max(1, count) * CHARACTER_EM * pt));
}
