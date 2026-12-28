/** The widths of a home header's parts, in points; undefined until the part has been laid out. */
export interface HeaderWidths {
  readonly rowPt: number | undefined;
  readonly logoPt: number | undefined;
  /** The settings button with its word, whether or not it is drawn that way. */
  readonly wordedSettingsPt: number | undefined;
}

/** What a home header draws for the settings button: with its word, or as an icon alone. Settings is always drawn. */
export type HeaderFit = 'word' | 'icon';

/**
 * What the row holds on one line beside the logo, giving up the settings word when it does not fit.
 * An unmeasured header gets the least, so the word only ever appears once it is known to fit.
 *
 * @param clearancePt - the least room kept between the logo and the button.
 */
export function homeHeaderFit(widths: Readonly<HeaderWidths>, clearancePt: number): HeaderFit {
  const { rowPt, logoPt, wordedSettingsPt } = widths;
  if (rowPt === undefined || logoPt === undefined || wordedSettingsPt === undefined) return 'icon';
  return logoPt + clearancePt + wordedSettingsPt <= rowPt ? 'word' : 'icon';
}
