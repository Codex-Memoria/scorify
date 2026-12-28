import { describe, expect, it } from '@jest/globals';
import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import type { Locale } from '@/lib/format';
import { fakeSettingStorage } from '@/test/fakeSettingStorage';
import { storedThemePreference } from '@/theme/themePreference';
import { ThemeProvider, useTheme, useThemeControl } from '@/theme/ThemeProvider';
import type { ThemeId } from '@/theme/theme.types';

/** The theme hooks inside a provider over a stored preference, which starts on `stored` when given. */
async function renderThemeControl(stored: ThemeId | undefined, locale: Locale = 'fr') {
  const themePreference = storedThemePreference(fakeSettingStorage());
  if (stored) themePreference.save(stored);
  const wrapper = ({ children }: Readonly<{ children: React.ReactNode }>): React.JSX.Element => (
    <ThemeProvider preference={themePreference} locale={locale}>
      {children}
    </ThemeProvider>
  );
  const { result } = await renderHook(() => useThemeControl(), { wrapper });
  return { themePreference, result };
}

describe('ThemeProvider', () => {
  it('starts in the theme kept from the last launch, the classic theme without one', async () => {
    expect((await renderThemeControl('pixel')).result.current.theme.id).toBe('pixel');
    expect((await renderThemeControl(undefined)).result.current.theme.id).toBe('classic');
  });

  it('switches the theme and keeps the choice for the next launch', async () => {
    const { themePreference, result } = await renderThemeControl('pixel');

    await act(async () => result.current.setTheme('cards'));

    expect(result.current.theme.id).toBe('cards');
    expect(themePreference.load()).toBe('cards');
  });

  it('draws the fonts a language lacks letters of in their stand-ins', async () => {
    const { result } = await renderThemeControl('vault', 'pl');

    expect(result.current.theme.fonts.display).toBe('DMMono_400Regular');
  });
});

describe('useTheme', () => {
  it('says what is missing when a view reads the theme without its provider', async () => {
    await expect(renderHook(() => useTheme())).rejects.toThrow('useTheme needs a ThemeProvider above it');
  });
});
