import React, { useState } from 'react';
import type { RenderResult } from '@testing-library/react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { I18nProvider, useI18n } from '@/i18n';
import { createLocaleStore, storedLocaleSetting } from '@/i18n/localeStore';
import type { SettingStorage } from '@/lib/settingStorage';
import { storedThemePreference } from '@/theme/themePreference';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { TourTargetsProvider } from '@/ui/tour/TourTargetsProvider';
import { NumberEntryProvider } from '@/ui/keyboard/NumberEntryProvider';
import { DialogHost } from '@/ui/feedback/DialogHost';
import { DialogProvider } from '@/ui/feedback/DialogProvider';
import { ServicesProvider } from '@/components/ServicesProvider';
import { StoreProvider } from '@/store/StoreProvider';
import { testApp } from './testApp';

interface TestProvidersProps {
  /** The settings kept on the phone; those of the test app by default. */
  readonly storage?: SettingStorage;
  readonly children: React.ReactNode;
}

/** The theme provider fed the language of the I18nProvider above it, as the root layout does. */
function LocalizedTheme({ storage, children }: Readonly<Required<TestProvidersProps>>): React.JSX.Element {
  const { locale } = useI18n();

  return (
    <ThemeProvider preference={storedThemePreference(storage)} locale={locale}>
      {children}
    </ThemeProvider>
  );
}

/** The app's providers as in the root layout, over the current test app: in the phone's language and the classic theme, unless `storage` holds another setting. */
export function TestProviders({ storage: given, children }: Readonly<TestProvidersProps>): React.JSX.Element {
  const { store, services, phoneLanguages, storage: kept } = testApp();
  const [storage] = useState(() => given ?? kept);
  const [localeStore] = useState(() =>
    createLocaleStore({ systemLanguages: () => phoneLanguages, onForeground: () => () => undefined, ...storedLocaleSetting(storage) })
  );

  return (
    <StoreProvider store={store}>
      <ServicesProvider services={services}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <I18nProvider store={localeStore}>
            <LocalizedTheme storage={storage}>
              <DialogProvider>
                <TourTargetsProvider>
                  <NumberEntryProvider>{children}</NumberEntryProvider>
                </TourTargetsProvider>
                <DialogHost />
              </DialogProvider>
            </LocalizedTheme>
          </I18nProvider>
        </GestureHandlerRootView>
      </ServicesProvider>
    </StoreProvider>
  );
}

/** Renders a screen or a component inside the app's providers, over the current test app and the settings of `storage`. */
export async function renderApp(ui: React.ReactElement, storage?: SettingStorage): Promise<RenderResult> {
  // As a wrapper, so rerender keeps the providers.
  return render(ui, {
    wrapper: ({ children }: Readonly<{ children: React.ReactNode }>) => (
      <TestProviders {...(storage === undefined ? {} : { storage })}>{children}</TestProviders>
    ),
  });
}

type Pressable = Parameters<typeof fireEvent.press>[0];

/**
 * Two taps on `element` before React renders again (it flushes at the end of the outer act), so both
 * reach the same handler, as two taps handled between two frames do on a phone. They are felt 130 ms apart: closer,
 * the second would be ignored as the ghost of the first.
 */
export async function doubleTap(element: Pressable): Promise<void> {
  await act(async () => {
    for (const timestamp of [1000, 1130]) await fireEvent.press(element, { nativeEvent: { timestamp } });
  });
}
