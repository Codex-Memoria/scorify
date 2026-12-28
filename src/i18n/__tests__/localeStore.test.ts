import { describe, expect, it } from '@jest/globals';
import type { Locale } from '@/lib/format';
import type { SettingStorage } from '@/lib/settingStorage';
import { parseLocaleSetting, pickLocale } from '@/i18n/localeSetting';
import { createLocaleStore, storedLocaleSetting } from '@/i18n/localeStore';
import { comeBack, fakePhone } from '@/test/fakePhone';

/** Settings storage over `values`, as the settings modules see it. */
const storageOver = (values: Map<string, string>): SettingStorage => ({
  get: (key) => values.get(key) ?? null,
  set: (key, value) => void values.set(key, value),
});

describe('locale setting', () => {
  it.each([
    [null, 'system'],
    ['klingon', 'system'],
    ['de', 'de'],
  ] as const)('reads %s as the setting %s', (stored, setting) => {
    expect(parseLocaleSetting(stored)).toBe(setting);
  });

  it('reads the language kept under its name in the settings storage', () => {
    const { loadSetting } = storedLocaleSetting(storageOver(new Map([['locale', 'it']])));

    const stored = loadSetting();

    expect(stored).toBe('it');
  });

  it('saves the language under its name in the settings storage', () => {
    const values = new Map<string, string>();

    storedLocaleSetting(storageOver(values)).saveSetting('de');

    expect([...values]).toEqual([['locale', 'de']]);
  });

  it.each([
    [['ja', 'nl', 'fr'], 'nl'],
    [['ja'], 'en'],
    [[], 'en'],
  ] as const)('picks the locale of %j among the phone languages', (languages, locale) => {
    expect(pickLocale(languages)).toBe(locale);
  });
});

describe('locale store', () => {
  it('starts in the stored language, or else the phone one', () => {
    expect(createLocaleStore(fakePhone(['pl'], 'it').ports).getState()).toEqual({ setting: 'it', locale: 'it' });
    expect(createLocaleStore(fakePhone(['pl']).ports).getState()).toEqual({ setting: 'system', locale: 'pl' });
  });

  it('saves a new setting and tells subscribers its language', () => {
    const { phone, ports } = fakePhone(['fr']);
    const store = createLocaleStore(ports);
    const seen: Locale[] = [];
    store.subscribe(() => seen.push(store.getState().locale));
    store.setSetting('de');
    expect(phone.stored).toBe('de');
    expect(store.getState()).toEqual({ setting: 'de', locale: 'de' });
    expect(seen).toEqual(['de']);
  });

  it('follows a phone language changed while the app was in the background', () => {
    const { phone, ports } = fakePhone(['fr']);
    const store = createLocaleStore(ports);
    store.subscribe(() => {});
    phone.languages = ['es'];
    comeBack(phone);
    expect(store.getState().locale).toBe('es');
  });

  it('keeps a language picked in the settings when the phone language changes', () => {
    const { phone, ports } = fakePhone(['fr'], 'en');
    const store = createLocaleStore(ports);
    store.subscribe(() => {});
    phone.languages = ['es'];
    comeBack(phone);
    expect(store.getState().locale).toBe('en');
  });

  it('notifies nobody when nothing changed', () => {
    const { phone, ports } = fakePhone(['fr']);
    const store = createLocaleStore(ports);
    let calls = 0;
    store.subscribe(() => calls++);

    comeBack(phone);

    expect(calls).toBe(0);
  });

  it('stops notifying once unsubscribed', () => {
    const { phone, ports } = fakePhone(['fr']);
    const store = createLocaleStore(ports);
    let calls = 0;
    const unsubscribe = store.subscribe(() => calls++);
    unsubscribe();
    phone.languages = ['es'];

    comeBack(phone);

    expect([calls, store.getState().locale]).toEqual([0, 'fr']);
  });

  it('listens to the foreground again when a subscriber comes back after the last one left', () => {
    const { phone, ports } = fakePhone(['fr']);
    const store = createLocaleStore(ports);
    store.subscribe(() => {})();
    store.subscribe(() => {});
    phone.languages = ['es'];

    comeBack(phone);

    expect(store.getState().locale).toBe('es');
  });

  it('listens to the foreground once while anyone subscribes', () => {
    const { phone, ports } = fakePhone(['fr']);
    const store = createLocaleStore(ports);
    const first = store.subscribe(() => {});
    const second = store.subscribe(() => {});
    expect(phone.foreground.size).toBe(1);
    first();
    expect(phone.foreground.size).toBe(1);
    second();
    expect(phone.foreground.size).toBe(0);
  });
});
