/** What a segmented control has to lay its options out in, and the text it writes them in. */
export interface SegmentRoom {
  readonly widthPt: number;
  /** The size of a label at ×1. */
  readonly fontSizePt: number;
  readonly fontScale: number;
}

/** A character's average width in em, bold: over the app's segment labels in its 8 languages, 0.53 with the arrows and capitals of a few up to 0.66. */
const CHARACTER_EM = 0.55;
/** The least room left on each side of a label, so that it does not touch the edge of the chosen option. */
const LABEL_MARGIN_PT = 4;

/** Whether every label holds on one line side by side; one that wraps next to one that does not reads as a mistake. */
export function fitsInRow(labels: readonly string[], { widthPt, fontSizePt, fontScale }: SegmentRoom): boolean {
  const longest = Math.max(...labels.map((label) => label.length));

  return longest * CHARACTER_EM * fontSizePt * fontScale <= widthPt / labels.length - 2 * LABEL_MARGIN_PT;
}
