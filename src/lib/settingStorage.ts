/**
 * The name of everything kept in the settings storage, which adds the `scorify.` prefix itself
 * (decision 0033); a draft's name ends with its game's id.
 */
export type SettingKey =
  | 'theme'
  | 'locale'
  | 'roundHighlights'
  | 'scoringHelp'
  | 'keepScreenOn'
  | 'haptics'
  | 'scoreKeys'
  | 'keyHaptics'
  | 'consentQuestion'
  | 'sendErrors'
  | 'sendUsage'
  | 'keptErrors'
  | 'quickRules'
  | 'tourOffered'
  | 'reviewRequest'
  | 'tourTrial'
  | `round:${string}`
  | `match:${string}`
  | `sheet:${string}`
  | `order:${string}`
  | `points:${string}`;

/** Small settings kept across launches, read synchronously so the first frame already uses them. */
export interface SettingStorage {
  get(key: SettingKey): string | null;
  set(key: SettingKey, value: string): void;
}
