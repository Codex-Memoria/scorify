import type { ViewStyle } from 'react-native';
import type { TextScale } from '@/ui/layout/useTextScale';

/** How the label and the players' cells share a row, and whether the sheet scrolls sideways. */
export interface SheetLayout {
  readonly isScrolled: boolean;
  /** At the largest text the label column takes short names without their rules, and a cell an avatar in place of a name. */
  readonly isNarrow: boolean;
  readonly label: ViewStyle;
  readonly cell: ViewStyle;
}

/** What the layout depends on: the players, the sheet's measured width (0 before that), the gap between cells, the text size. */
export interface SheetSpace {
  readonly players: number;
  readonly widthPt: number;
  readonly gapPt: number;
  readonly textScale: TextScale;
}

/** Between two cells of the sheet, side by side or one above the other. */
export const CELL_GAP = 'xs';
/** Up to four players the columns and the box names share the width, at the normal text size. */
const MOST_SHARED_COLUMNS = 4;
/** The box names' column once it stops sharing: under it, large text breaks words apart. */
const LABEL_WIDTH_PT = 130;
/** A scrolled column holds a three-digit total at the largest text. */
const MIN_SCROLLED_CELL_WIDTH_PT = 60;
/** The box names' column while the width is shared: four players keep a 48 pt touch target at 360 pt. */
const SHARED_LABEL_WIDTH_PT = 112;

/**
 * The layout of the whole sheet. Scrolled sideways, it shows whole columns and half of the next one:
 * a sliver of it reads as the edge of the sheet, and the players past it go unseen.
 */
export function sheetLayoutOf({ players, widthPt, gapPt, textScale }: SheetSpace): SheetLayout {
  const isFew = players <= MOST_SHARED_COLUMNS;
  if (isFew && textScale === 'regular') return { isScrolled: false, isNarrow: false, label: { width: SHARED_LABEL_WIDTH_PT }, cell: { flex: 1 } };
  const isNarrow = textScale === 'largest';
  const roomPt = widthPt - LABEL_WIDTH_PT - gapPt;
  const label = { width: LABEL_WIDTH_PT };
  // Until the sheet is measured, the columns that may share a row are taken to fit.
  const allFit = widthPt === 0 ? isFew : players * (MIN_SCROLLED_CELL_WIDTH_PT + gapPt) <= roomPt;
  if (allFit) return { isScrolled: false, isNarrow, label, cell: { flex: 1 } };

  return { isScrolled: true, isNarrow, label, cell: { width: scrolledCellWidth(widthPt, roomPt, gapPt) } };
}

function scrolledCellWidth(widthPt: number, roomPt: number, gapPt: number): number {
  if (widthPt === 0) return MIN_SCROLLED_CELL_WIDTH_PT;
  const whole = Math.max(1, Math.floor(roomPt / (MIN_SCROLLED_CELL_WIDTH_PT + gapPt) - 0.5));

  return (roomPt - whole * gapPt) / (whole + 0.5);
}
