/** The name of everything kept in the settings storage. */
export type SettingKey = 'locale' | 'theme';

/** Small settings kept across launches, read synchronously so the first frame already uses them. */
export interface SettingStorage {
  get(key: SettingKey): string | null;
  set(key: SettingKey, value: string): void;
}
