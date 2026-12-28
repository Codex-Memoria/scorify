import { getLocales } from 'expo-localization';
import type { ErrorLog } from '@/services/ports';
import { onForeground } from './foreground';

/** The phone's language settings, as the locale store reads them. */
export interface SystemLocale {
  /** The phone's language codes, most preferred first; none, and the error noted, when they cannot be read. */
  systemLanguages(): readonly string[];
  /** Calls the listener each time the app comes back to the foreground; returns the unsubscribe. */
  onForeground(listener: () => void): () => void;
}

/** The phone's language settings, read from expo-localization. */
export function createSystemLocale(errors: Pick<ErrorLog, 'record'>): SystemLocale {
  return {
    systemLanguages() {
      try {
        return getLocales().flatMap((l) => (l.languageCode ? [l.languageCode] : []));
      } catch (error) {
        errors.record('error', new Error('Reading the phone languages failed', { cause: error }));
        return [];
      }
    },
    onForeground,
  };
}
