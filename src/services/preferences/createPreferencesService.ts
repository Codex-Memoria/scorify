import type { PreferenceKey } from '@/domain/preferences';
import { PREFERENCE_KEYS } from '@/domain/preferences';
import type { KeyValueStorage } from '@/services/ports';
import type { AppStore } from '@/store/store';

/** Display preferences remembered across launches (layouts, highlights, help shown or hidden). */
export interface PreferencesService {
  /** Puts every preference storage holds into the store, where views read them; run once at launch. */
  load(): void;
  /** Remembers `value` for `key`; every view reading the key shows it at once. */
  set(key: PreferenceKey, value: string): void;
}

/** What the preferences service is built from. */
export interface PreferencesServiceDeps {
  readonly storage: KeyValueStorage;
  readonly store: AppStore;
}

/** Builds the preferences service; the store holds every preference, storage keeps them across launches. */
export function createPreferencesService({ storage, store }: PreferencesServiceDeps): PreferencesService {
  return {
    load: () => {
      for (const key of PREFERENCE_KEYS) {
        const value = storage.get(key);
        if (value !== null) store.getState().setPreference(key, value);
      }
    },
    set: (key, value) => {
      store.getState().setPreference(key, value);
      storage.set(key, value);
    },
  };
}
