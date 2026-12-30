/** The colour of the clock and the battery: `light` over something dark. */
export type StatusBarStyle = 'light' | 'dark';

interface StatusBarBackground {
  /** Whether the launch screen, pale in every theme, has gone. */
  readonly isLaunched: boolean;
  readonly isDarkTheme: boolean;
}

/** The screens whose page reaches the top edge; `(tabs)` is the home until a tab is chosen. The others start under a dark band. */
const SCREENS_WITHOUT_BAND: ReadonlySet<string> = new Set(['(tabs)', 'index', 'themes']);

/**
 * The status bar style that reads at the top of a screen.
 * It goes through the stack's options: on iOS the stack overrules the `StatusBar` component.
 *
 * @param screen - the route name, or the chosen tab's.
 */
export function statusBarStyleOf(screen: string, { isLaunched, isDarkTheme }: StatusBarBackground): StatusBarStyle {
  if (!isLaunched) return 'dark';

  return isDarkTheme || !SCREENS_WITHOUT_BAND.has(screen) ? 'light' : 'dark';
}
