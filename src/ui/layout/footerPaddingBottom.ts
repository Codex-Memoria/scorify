/** What sets the space under a footer's button, in points. */
export interface FooterPaddingInput {
  /** The space the bar asks for under its button. */
  readonly ownPt: number;
  readonly homeIndicatorPt: number;
  /** The least space under the button's box while the keyboard is up: the gap kept to its visible bottom, plus its relief. */
  readonly keyboardClearancePt: number;
  readonly keyboardCovers: boolean;
  /** When the bar sits on the tab bar, which clears the home indicator itself: the space under the button while the keyboard is down. */
  readonly tabBarRestPt: number | undefined;
}

/**
 * The padding under a footer's button: the home indicator's inset on top of its own step, or the clearance above the keyboard when that is more;
 * on the tab bar, `tabBarRestPt` while the keyboard is down.
 */
export function footerPaddingBottom({
  ownPt,
  homeIndicatorPt,
  keyboardClearancePt,
  keyboardCovers,
  tabBarRestPt,
}: Readonly<FooterPaddingInput>): number {
  if (keyboardCovers) return Math.max(ownPt, keyboardClearancePt);
  return tabBarRestPt ?? homeIndicatorPt + ownPt;
}
