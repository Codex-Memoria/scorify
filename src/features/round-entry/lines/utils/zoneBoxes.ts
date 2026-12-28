/** The width of a box beside its line's name: three digits at ×1.3, and the room for the longest habitat of Cascadia before two of them. */
export const BESIDE_BOX_WIDTH_PT = 58;

/** What a digit past the third adds to it, for the totals of a sheet the player composed. */
const EXTRA_DIGIT_WIDTH_PT = 20;

/** The boxes a zone sets beside its name; more take rows of their own under it. */
const MAX_BESIDE = 2;

/** The room a zone has: half the sheet's width, or too large a text to set a box beside its name. */
export interface ZoneRoom {
  readonly isNarrow: boolean;
  readonly isStacked: boolean;
}

/** Whether a zone of `boxCount` boxes sets them on the line of its name. */
export function isBesideName(boxCount: number, { isNarrow, isStacked }: ZoneRoom): boolean {
  return !isNarrow && !isStacked && boxCount <= MAX_BESIDE;
}

/** The width of a box beside its line's name, holding `text`. */
export function besideWidthPt(text: string): number {
  return BESIDE_BOX_WIDTH_PT + Math.max(0, text.length - 3) * EXTRA_DIGIT_WIDTH_PT;
}

/** `boxes` in the rows a zone lays under its name: three digits stay readable in each. */
export function boxRows<T>(boxes: readonly T[], room: ZoneRoom): T[][] {
  const perRow = boxesPerRow(boxes.length, room);

  return Array.from({ length: Math.ceil(boxes.length / perRow) }, (_, row) => boxes.slice(row * perRow, (row + 1) * perRow));
}

function boxesPerRow(boxCount: number, { isNarrow, isStacked }: ZoneRoom): number {
  if (isNarrow) return 1;
  if (boxCount % 3 === 0) return 3;

  return isStacked ? 2 : 4;
}
