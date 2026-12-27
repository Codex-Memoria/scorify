import type { Locale } from '@/lib/format';
import type { SettingStorage } from '@/lib/settingStorage';
import type { LocaleSetting } from './localeSetting';
import { parseLocaleSetting, pickLocale } from './localeSetting';

/** The language setting and the language it gives on this phone. */
export interface LocaleState {
  readonly setting: LocaleSetting;
  readonly locale: Locale;
}

/** What the store needs from the phone and the rest of the app. */
export interface LocalePorts {
  /** The phone's language codes, most preferred first. */
  readonly systemLanguages: () => readonly string[];
  /** Calls the listener each time the app comes back to the foreground; returns the unsubscribe. */
  readonly onForeground: (listener: () => void) => () => void;
  readonly loadSetting: () => string | null;
  readonly saveSetting: (setting: LocaleSetting) => void;
}

/** The current language as an external store for `useSyncExternalStore`. */
export interface LocaleStore {
  readonly getState: () => LocaleState;
  readonly subscribe: (listener: () => void) => () => void;
  readonly setSetting: (setting: LocaleSetting) => void;
}

const STORAGE_KEY = 'locale';

/** The language setting kept in `storage` with the other settings. */
export function storedLocaleSetting(storage: SettingStorage): Pick<LocalePorts, 'loadSetting' | 'saveSetting'> {
  return {
    loadSetting: () => storage.get(STORAGE_KEY),
    saveSetting: (setting) => storage.set(STORAGE_KEY, setting),
  };
}

/** The language store: resolves "system" from the phone languages, read again on each return to the foreground while anyone subscribes. */
export function createLocaleStore(ports: LocalePorts): LocaleStore {
  const listeners = new Set<() => void>();
  let stopForeground: (() => void) | undefined;
  const resolve = (setting: LocaleSetting): LocaleState => ({
    setting,
    locale: setting === 'system' ? pickLocale(ports.systemLanguages()) : setting,
  });

  let state = resolve(parseLocaleSetting(ports.loadSetting()));

  function update(next: LocaleState): void {
    if (next.setting === state.setting && next.locale === state.locale) return;
    state = next;
    listeners.forEach((listener) => listener());
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      // Android lets the user change the phone language without restarting the app; iOS restarts it.
      stopForeground ??= ports.onForeground(() => update(resolve(state.setting)));
      return () => {
        listeners.delete(listener);
        if (listeners.size > 0) return;
        stopForeground?.();
        stopForeground = undefined;
      };
    },
    setSetting(setting) {
      ports.saveSetting(setting);
      update(resolve(setting));
    },
  };
}
