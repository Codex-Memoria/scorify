import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import fr from '@/i18n/fr';
import { storedThemePreference } from '@/theme/themePreference';
import { resetApp, testApp } from '@/test/testApp';
import type { ThemeId } from '@/theme/theme.types';

/** The styles of the status bars mounted, in the order they mounted: the last is the one the phone shows. */
const mockBars: string[] = [];

// A bar counts while it is mounted, as the real one holds its style while it is; the router reads the rest of the module.
jest.mock('expo-status-bar', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    ...jest.requireActual<object>('expo-status-bar'),
    StatusBar: ({ style }: { readonly style: string }) => {
      useEffect(() => {
        mockBars.push(style);
        return () => {
          mockBars.splice(mockBars.indexOf(style), 1);
        };
      }, [style]);
      return null;
    },
  };
});

// The app's real routes over the test app, as in root.test.tsx.
jest.unmock('expo-router');
jest.mock('@/composition', () => {
  const { testApp: current } = jest.requireActual<typeof import('@/test/testApp')>('@/test/testApp');
  const { localeStoreOf } = jest.requireActual<typeof import('@/test/localeStoreOf')>('@/test/localeStoreOf');
  const { storedThemePreference } = jest.requireActual<typeof import('@/theme/themePreference')>('@/theme/themePreference');

  return {
    get store() {
      return current().store;
    },
    get services() {
      return current().services;
    },
    get localeStore() {
      return localeStoreOf(current());
    },
    get themePreference() {
      return storedThemePreference(current().storage);
    },
  };
});

/** renderRouter loads every route of src/app on its first render, the heaviest render of the suite. */
const ROUTER_TIMEOUT_MS = 60_000;

beforeEach(() => {
  resetApp();
  mockBars.length = 0;
  // The launch screen's 4 s first-frame cap takes it away: on the fake clock it never fires on its own.
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('status bar under the launch screen', () => {
  // Whatever the home asks for, the launch screen on top sets dark icons until it is gone: in Jest no frame displays,
  // so it stays up until its first-frame cap, which the fake clock holds back.
  it.each<ThemeId>(['classic', 'cards'])(
    'has dark icons over the home of the %s theme, whatever the home asks for, while the launch screen covers it',
    async (theme) => {
      storedThemePreference(testApp().storage).save(theme);
      await renderRouter('src/app', { initialUrl: '/' });
      await screen.findByRole('tab', { name: fr.tabs.players });

      expect(mockBars.at(-1)).toBe('dark');
    },
    ROUTER_TIMEOUT_MS
  );
});
