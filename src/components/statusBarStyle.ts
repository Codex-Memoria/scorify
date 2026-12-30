import { isDark } from '@/theme/color';
import type { Theme } from '@/theme/theme.types';

/** The colour of the clock and the battery: `light` over something dark. */
export type StatusBarStyle = 'light' | 'dark';

interface StatusBarBackground {
  /** Whether the launch screen, pale in every theme, has gone. */
  readonly isLaunched: boolean;
  readonly colors: Theme['colors'];
}

/** The screens whose page reaches the top edge; `(tabs)` is the home until a tab is chosen. */
const PAGES: ReadonlySet<string> = new Set(['(tabs)', 'index', 'themes']);

/** The sheets whose header has the sheet's own colour. Every other screen starts with the dark band. */
const PLAIN_SHEETS: ReadonlySet<string> = new Set(['games/choose', 'games/guide', 'game/[id]/order', 'game/[id]/rules', 'players/edit']);

/** The colour at the top of a screen, by its route name or the chosen tab's. */
export function topColorOf(screen: string, colors: Theme['colors']): string {
  if (PAGES.has(screen)) return colors.bg;

  return PLAIN_SHEETS.has(screen) ? colors.surface : colors.hero;
}

/**
 * The status bar style that reads at the top of a screen.
 * It goes through the stack's options: on iOS the stack overrules the `StatusBar` component.
 *
 * @param screen - the route name, or the chosen tab's.
 */
export function statusBarStyleOf(screen: string, { isLaunched, colors }: StatusBarBackground): StatusBarStyle {
  return isLaunched && isDark(topColorOf(screen, colors)) ? 'light' : 'dark';
}
