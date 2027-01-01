/** The window the pad opens in, in points. */
export interface PadWindow {
  readonly width: number;
  readonly height: number;
}

/** The least a key must hold, in points: a finger, and a digit at the phone's text size. */
export interface KeyContent {
  readonly touchPt: number;
  readonly digitPt: number;
}

/** How the pad lays out its keys: ten digits in four rows, or in two in a window too low for them. */
export interface NumberPadLayout {
  readonly isLow: boolean;
  readonly keyHeightPt: number;
  /** How wide the keys get before the pad centres them. */
  readonly maxWidthPt: number;
}

/** Under these heights four rows leave no room for a score: a split screen or a folded phone, and a small tablet on its side. */
const LOW_UNDER_PT = { upright: 560, sideways: 700 } as const;
/** The share of the window's height a key takes, between the smallest touch target and the height past which a thumb travels for nothing. */
const KEY_SHARE = 1 / 15;
const MAX_KEY_HEIGHT_PT = 56;
/** The height of a digit's line and the key's borders, for each point of its size. */
const DIGIT_LINE = 1.25;
/** Keys about as wide on a tablet as on a large phone, in four columns or in seven. */
const MAX_WIDTH_PT = { fourRows: 440, twoRows: 720 } as const;

/** Whether a window is too low for four rows of keys, or for a footer between them and the score. */
export function isLowWindow({ width, height }: Readonly<PadWindow>): boolean {
  return height < (width > height ? LOW_UNDER_PT.sideways : LOW_UNDER_PT.upright);
}

/** The pad's layout in a window. */
export function numberPadLayoutOf(window: Readonly<PadWindow>, { touchPt, digitPt }: Readonly<KeyContent>): NumberPadLayout {
  const leastHeightPt = Math.max(touchPt, Math.ceil(digitPt * DIGIT_LINE));
  if (isLowWindow(window)) return { isLow: true, keyHeightPt: leastHeightPt, maxWidthPt: MAX_WIDTH_PT.twoRows };
  const keyHeightPt = Math.max(leastHeightPt, Math.min(MAX_KEY_HEIGHT_PT, Math.round(window.height * KEY_SHARE)));

  return { isLow: false, keyHeightPt, maxWidthPt: MAX_WIDTH_PT.fourRows };
}
