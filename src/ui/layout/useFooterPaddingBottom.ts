import { useTheme } from '@/theme/ThemeProvider';
import { footerPaddingBottom } from './footerPaddingBottom';
import { useBottomInset } from './useBottomInset';
import { useIsOnTabBar } from './TabBarProvider';
import { useKeyboardCover } from './useKeyboardCovering';

/** The padding under a footer's button, and the time it takes to move there when the keyboard comes or goes. */
export interface FooterPadding {
  readonly paddingBottomPt: number;
  readonly transitionMs: number;
}

/**
 * The padding under a footer's button: it clears the home indicator and follows the keyboard while it covers the window;
 * on the tab bar, which clears the indicator itself, it is `topPt`, the space above the button.
 */
export function useFooterPaddingBottom(ownPt: number, topPt: number): FooterPadding {
  const th = useTheme();
  const homeIndicatorPt = useBottomInset();
  const isOnTabBar = useIsOnTabBar();
  const { covering, durationMs } = useKeyboardCover();
  // The primary button's relief hangs below its box, so its visible bottom is `relief` under the box's:
  // the gap to the keyboard is measured there (decision 0012).
  const keyboardClearancePt = th.space.md + th.button.primary.relief;
  const paddingBottomPt = footerPaddingBottom({
    ownPt,
    homeIndicatorPt,
    keyboardClearancePt,
    keyboardCovers: covering,
    tabBarRestPt: isOnTabBar ? topPt : undefined,
  });
  return { paddingBottomPt, transitionMs: durationMs };
}
