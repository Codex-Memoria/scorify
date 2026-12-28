import type { LocaleStore } from '@/i18n/localeStore';
import { createLocaleStore, storedLocaleSetting } from '@/i18n/localeStore';
import type { TestApp } from './testApp';

const localeStores = new WeakMap<TestApp, LocaleStore>();

/** The language store of `app`, over its phone languages and its settings: one per app, as the composition root builds one. */
export function localeStoreOf(app: TestApp): LocaleStore {
  const known = localeStores.get(app);
  if (known) return known;
  const store = createLocaleStore({
    systemLanguages: () => app.phoneLanguages,
    onForeground: () => () => undefined,
    ...storedLocaleSetting(app.storage),
  });
  localeStores.set(app, store);

  return store;
}
