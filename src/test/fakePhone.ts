import type { LocalePorts } from '@/i18n/localeStore';

/** What a test changes on a phone: its languages and stored setting, and the listeners waiting for the foreground. */
export interface FakePhone {
  languages: string[];
  stored: string | null;
  readonly foreground: Set<() => void>;
}

/** A phone whose languages, stored setting and foreground the test controls, with the ports the locale store reads it through. */
export function fakePhone(languages: string[], stored: string | null = null): { phone: FakePhone; ports: LocalePorts } {
  const phone: FakePhone = { languages, stored, foreground: new Set() };
  const ports: LocalePorts = {
    systemLanguages: () => phone.languages,
    onForeground: (listener) => {
      phone.foreground.add(listener);
      return () => phone.foreground.delete(listener);
    },
    loadSetting: () => phone.stored,
    saveSetting: (setting) => {
      phone.stored = setting;
    },
  };
  return { phone, ports };
}

/** Brings the app back to the foreground, as the phone does. */
export function comeBack(phone: Readonly<FakePhone>): void {
  phone.foreground.forEach((listener) => listener());
}
