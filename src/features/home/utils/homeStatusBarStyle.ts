/** The status bar icons' colour. */
export type HomeStatusBarStyle = 'light' | 'dark';

interface HomeStatusBarState {
  readonly isFocused: boolean;
  readonly isDark: boolean;
}

/** What the home sets of the status bar: icons that read on its page, light on a dark theme; none while another screen is on top. */
export function homeStatusBarStyle({ isFocused, isDark }: Readonly<HomeStatusBarState>): HomeStatusBarStyle | undefined {
  if (!isFocused) return undefined;
  return isDark ? 'light' : 'dark';
}
