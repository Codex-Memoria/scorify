import type { SettingKey, SettingStorage } from '@/lib/settingStorage';

/** Settings kept in memory, starting from `stored`. */
export function fakeSettingStorage(stored: Readonly<Partial<Record<SettingKey, string>>> = {}): SettingStorage {
  const values = new Map<string, string>(Object.entries(stored));

  return {
    get: (key) => values.get(key) ?? null,
    set: (key, value) => void values.set(key, value),
  };
}
