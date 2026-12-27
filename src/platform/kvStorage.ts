import Storage from 'expo-sqlite/kv-store';
import type { SettingKey } from '@/lib/settingStorage';
import type { ErrorLog, KeyValueStorage } from '@/services/ports';

/** Set on every key here only, so no module can store one without it (decision 0033). */
const KEY_PREFIX = 'scorify.';

/**
 * Small settings kept across launches (theme, language, display choices), read synchronously so the first frame
 * already uses them.
 *
 * Never throws, as a phone can refuse its storage: a read then gives null and a write is dropped, so the setting is
 * back to its default at the next launch. Each failure is recorded in `errors`.
 */
export function createKvStorage(errors: Pick<ErrorLog, 'record'>): KeyValueStorage {
  const noting = <T>(failure: string, task: () => T): T | null => {
    try {
      return task();
    } catch (e) {
      errors.record('error', new Error(failure, { cause: e }));

      return null;
    }
  };

  return {
    get: (key) => noting(`Setting ${key} not read`, () => Storage.getItemSync(storedKey(key))),
    set: (key, value) => void noting(`Setting ${key} not saved`, () => Storage.setItemSync(storedKey(key), value)),
    remove: (key) => void noting(`Setting ${key} not removed`, () => Storage.removeItemSync(storedKey(key))),
  };
}

/** The key the phone holds for `key`. */
function storedKey(key: SettingKey): string {
  return `${KEY_PREFIX}${key}`;
}
