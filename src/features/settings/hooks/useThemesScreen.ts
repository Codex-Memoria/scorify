import { useI18n } from '@/i18n';
import { useGoBack } from '@/features/settings/hooks/useGoBack';
import { themeIn } from '@/theme/fontStandIns';
import { useThemeControl } from '@/theme/ThemeProvider';
import type { Theme, ThemeId } from '@/theme/theme.types';
import { accessibleThemeIds, themeList } from '@/theme/themes';

/** The themes on offer, grouped as the screen lists them, and what picking one does. */
export interface ThemesOverview {
  readonly currentId: ThemeId;
  /** The themes that set a mood, listed first. */
  readonly moods: readonly Theme[];
  /** The themes made for readability, such as high contrast. */
  readonly accessible: readonly Theme[];
  readonly choose: (id: ThemeId) => void;
  readonly goBack: () => void;
}

/** Reads the themes and switches the app to the one picked. */
export function useThemesScreen(): ThemesOverview {
  const goBack = useGoBack();
  const { theme, setTheme } = useThemeControl();
  const { locale } = useI18n();
  // Each theme in the fonts it draws in this language, so a name never mixes two faces.
  const offered = themeList.map((t) => themeIn(t, locale));
  return {
    currentId: theme.id,
    moods: offered.filter((t) => !accessibleThemeIds.includes(t.id)),
    accessible: offered.filter((t) => accessibleThemeIds.includes(t.id)),
    choose: setTheme,
    goBack,
  };
}
