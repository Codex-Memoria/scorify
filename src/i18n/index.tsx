import React, { createContext, useContext, useMemo, useSyncExternalStore } from 'react';
import type { Locale } from '@/lib/format';
import de from './de';
import en from './en';
import es from './es';
import type { Dict } from './fr';
import fr from './fr';
import it from './it';
import type { LocaleSetting } from './localeSetting';
import type { LocaleStore } from './localeStore';
import nl from './nl';
import pl from './pl';
import pt from './pt';

export type { Dict, LocaleSetting };

/**
 * Each language's name in that language, never translated, so anyone finds theirs whatever the app's
 * language. Kept in alphabetical order of these names, the order of the language picker.
 */
export const LANGUAGE_NAMES: Readonly<Record<Locale, string>> = {
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  it: 'Italiano',
  nl: 'Nederlands',
  pl: 'Polski',
  pt: 'Português',
};

const dicts: Readonly<Record<Locale, Dict>> = { fr, en, de, es, it, pt, nl, pl };

interface I18nValue {
  readonly tr: Dict;
  readonly locale: Locale;
  readonly setting: LocaleSetting;
  readonly setSetting: (setting: LocaleSetting) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

interface I18nProviderProps {
  /** The language setting and the language it gives, built once by the composition root. */
  readonly store: LocaleStore;
  readonly children: React.ReactNode;
}

/** Provides the dictionary of the current language to the tree and re-renders it when the language changes. */
export function I18nProvider({ store, children }: Readonly<I18nProviderProps>): React.JSX.Element {
  const { getState, subscribe, setSetting } = store;
  const { setting, locale } = useSyncExternalStore(subscribe, getState);
  const value = useMemo(() => ({ tr: dicts[locale], locale, setting, setSetting }), [locale, setting, setSetting]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** The dictionary of the current language, the source of every visible text. */
export function useT(): Dict {
  return useI18n().tr;
}

/** The current dictionary and locale, with the language setting and its setter. */
export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useT needs an I18nProvider above it');
  return value;
}
