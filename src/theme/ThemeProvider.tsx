import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { Theme, ThemeId } from './theme.types';
import { themes } from './themes';
import type { Locale } from '@/lib/format';
import { themeIn } from './fontStandIns';
import type { ThemePreference } from './themePreference';

interface ThemeContextValue {
  readonly theme: Theme;
  readonly setTheme: (id: ThemeId) => void;
}

interface ThemeProviderProps {
  /** Where the chosen theme is read at start and saved on each change. */
  readonly preference: ThemePreference;
  /** The language the app shows, whose letters some fonts lack (fontStandIns.ts). */
  readonly locale: Locale;
  readonly children: React.ReactNode;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Provides the current theme to the tree, in the fonts of the app's language, starting from the saved preference and saving each change. */
export function ThemeProvider({ preference, locale, children }: Readonly<ThemeProviderProps>): React.JSX.Element {
  const [themeId, setThemeId] = useState<ThemeId>(() => preference.load());

  const setTheme = useCallback(
    (id: ThemeId) => {
      setThemeId(id);
      preference.save(id);
    },
    [preference]
  );

  const value = useMemo(() => ({ theme: themeIn(themes[themeId], locale), setTheme }), [themeId, locale, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** The current theme, whose tokens give every colour, font and size. */
export function useTheme(): Theme {
  return useThemeControl().theme;
}

/** The current theme and its setter, which switches the theme and saves the choice. */
export function useThemeControl(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme needs a ThemeProvider above it');
  return value;
}
