import { describe, expect, it, jest } from '@jest/globals';
import { createSystemLocale } from '@/platform/systemLocale';
import { causeOf } from '@/test/causeOf';

let mockLanguages: () => (string | null)[] = () => ['fr'];
jest.mock('expo-localization', () => ({ getLocales: () => mockLanguages().map((languageCode) => ({ languageCode })) }));

const mockAppStateListeners = new Set<(status: string) => void>();
jest.mock('react-native/Libraries/AppState/AppState', () => ({
  __esModule: true,
  default: {
    addEventListener: (_type: string, listener: (status: string) => void) => {
      mockAppStateListeners.add(listener);
      return { remove: () => mockAppStateListeners.delete(listener) };
    },
  },
}));

const recorded: unknown[] = [];
const phone = createSystemLocale({ record: (_kind, error) => recorded.push(error) });

describe('system locale', () => {
  it('reads the phone languages in order, skipping those without a code', () => {
    mockLanguages = () => ['de', null, 'fr'];
    expect(phone.systemLanguages()).toEqual(['de', 'fr']);
  });

  it('gives no language and notes the error when the phone languages cannot be read', () => {
    const refused = new Error('no locales');
    mockLanguages = () => {
      throw refused;
    };
    expect(phone.systemLanguages()).toEqual([]);
    expect(recorded).toEqual([expect.any(Error)]);
    expect(recorded[0]).toMatchObject({ message: 'Reading the phone languages failed' });
    expect(causeOf(recorded[0])).toBe(refused);
  });

  it('calls back each time the app comes back to the foreground, until unsubscribed', () => {
    const comebacks: string[] = [];
    const stop = phone.onForeground(() => comebacks.push('back'));
    mockAppStateListeners.forEach((listener) => listener('background'));
    mockAppStateListeners.forEach((listener) => listener('active'));
    stop();
    mockAppStateListeners.forEach((listener) => listener('active'));
    expect(comebacks).toEqual(['back']);
  });
});
