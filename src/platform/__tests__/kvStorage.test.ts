import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createKvStorage } from '@/platform/kvStorage';

// What the device holds, under the keys it receives; `refusing` throws on every call, as when it has no storage to give.
const mockDevice = { entries: new Map<string, string>(), refusing: false };

function mockEntries(): Map<string, string> {
  if (mockDevice.refusing) throw new Error('SQLITE_CANTOPEN');
  return mockDevice.entries;
}

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (key: string) => mockEntries().get(key) ?? null,
    setItemSync: (key: string, value: string) => void mockEntries().set(key, value),
    removeItemSync: (key: string) => void mockEntries().delete(key),
  },
}));

const recorded: unknown[] = [];
const kvStorage = createKvStorage({ record: (_kind, error) => recorded.push(error) });

beforeEach(() => {
  mockDevice.entries.clear();
  mockDevice.refusing = false;
  recorded.length = 0;
});

describe('settings storage', () => {
  it('reads a setting under the scorify. prefix', () => {
    mockDevice.entries.set('scorify.theme', 'pixel');

    const stored = kvStorage.get('theme');

    expect(stored).toBe('pixel');
  });

  it('saves a setting under the scorify. prefix', () => {
    kvStorage.set('theme', 'pixel');

    expect([...mockDevice.entries]).toEqual([['scorify.theme', 'pixel']]);
  });

  it('removes a setting under the scorify. prefix', () => {
    mockDevice.entries.set('scorify.theme', 'pixel');

    kvStorage.remove('theme');

    expect(mockDevice.entries.size).toBe(0);
  });

  it('reads nothing and keeps going when storage fails, noting each failure with its cause', () => {
    mockDevice.refusing = true;

    const read = kvStorage.get('theme');
    kvStorage.set('theme', 'cards');
    kvStorage.remove('theme');

    const cause = expect.objectContaining({ message: 'SQLITE_CANTOPEN' });
    expect(read).toBeNull();
    expect(recorded).toEqual([
      expect.objectContaining({ message: 'Setting theme not read', cause }),
      expect.objectContaining({ message: 'Setting theme not saved', cause }),
      expect.objectContaining({ message: 'Setting theme not removed', cause }),
    ]);
  });
});

describe('settings keys', () => {
  it('leaves the refusal of an undeclared key to the type checker (decision 0033)', () => {
    // @ts-expect-error: every stored key is declared in SettingKey (decision 0033)
    const undeclared = () => kvStorage.get('volume');

    expect(undeclared).toBeDefined();
  });
});
