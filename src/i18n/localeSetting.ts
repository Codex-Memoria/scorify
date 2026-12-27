import type { Locale } from '@/lib/format';
import { LOCALES } from '@/lib/format';

/** The language chosen in the settings, or `system` to follow the phone. */
export type LocaleSetting = Locale | 'system';

/** For a phone in a language Scorify does not speak. */
const FALLBACK_LOCALE: Locale = 'en';

function isLocale(value: string | null): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/** The stored setting; nothing stored, or a value no longer known, follows the phone. */
export function parseLocaleSetting(stored: string | null): LocaleSetting {
  return stored === 'system' || isLocale(stored) ? stored : 'system';
}

/**
 * The first of the phone's languages Scorify speaks, English otherwise.
 * @param languages - language codes, most preferred first
 */
export function pickLocale(languages: readonly string[]): Locale {
  return languages.find(isLocale) ?? FALLBACK_LOCALE;
}
