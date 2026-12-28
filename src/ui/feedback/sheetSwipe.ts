/** How far the finger moves along the screen before a pan takes over from a tap or a scroll, about the platforms' touch slop. */
export const SWIPE_ACTIVATION_PT = 10;

/** The share of its height a sheet must be pulled down to close on release. */
const DISMISS_DISTANCE_RATIO = 0.25;

/** The least a release closes a sheet at, however small it is: a touch target's size, so a slip on the header never closes it. */
const MIN_DISMISS_DISTANCE_PT = 48;

/** The most a release asks, however tall the sheet: a quarter of the filters sheet (666 pt) is 166 pt, too far for a thumb. */
const MAX_DISMISS_DISTANCE_PT = 120;

/** The speed from which a release is a flick, which closes the sheet over a shorter distance. */
const FLICK_VELOCITY_PT_PER_S = 1000;

/** The least a flick travels: a fast brush of the finger is not a swipe. */
const MIN_FLICK_DISTANCE_PT = 24;

/** What a release is judged on: how far and how fast the finger went down, and the sheet's height (0 until measured). */
export interface SheetRelease {
  readonly translationPt: number;
  readonly velocityPtPerS: number;
  readonly heightPt: number;
}

/** Whether letting go closes the sheet: it went far enough down, or was flicked down over a short distance. */
export function shouldDismissSheet({ translationPt, velocityPtPerS, heightPt }: Readonly<SheetRelease>): boolean {
  // Called from the gesture's callbacks on the UI thread: the directive lets the worklets runtime copy it there.
  'worklet';
  if (translationPt <= 0) return false;
  const isFarEnough = translationPt >= Math.min(Math.max(heightPt * DISMISS_DISTANCE_RATIO, MIN_DISMISS_DISTANCE_PT), MAX_DISMISS_DISTANCE_PT);
  const isFlicked = velocityPtPerS >= FLICK_VELOCITY_PT_PER_S && translationPt >= MIN_FLICK_DISTANCE_PT;
  return isFarEnough || isFlicked;
}
