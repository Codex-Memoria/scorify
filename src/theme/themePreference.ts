import type { SettingStorage } from '@/lib/settingStorage';
import type { ThemeId } from './theme.types';
import { themes } from './themes';

/** Where the chosen theme is kept across launches. */
export interface ThemePreference {
  load(): ThemeId;
  save(id: ThemeId): void;
}

const STORAGE_KEY = 'theme';

/** The theme kept in `storage`; the classic theme when none, or one this version does not know, is stored. */
export function storedThemePreference(storage: SettingStorage): ThemePreference {
  return {
    load() {
      const stored = storage.get(STORAGE_KEY);
      return stored !== null && isThemeId(stored) ? stored : 'classic';
    },
    save: (id) => storage.set(STORAGE_KEY, id),
  };
}

/** Whether a stored value names one of the app's themes. */
function isThemeId(value: string): value is ThemeId {
  return Object.hasOwn(themes, value);
}
