import { describe, expect, it } from '@jest/globals';
import { createMemoryStorage } from '@/test/fakes';
import { storedThemePreference } from '@/theme/themePreference';

describe('theme preference', () => {
  it('starts in the classic theme when none is stored', () => {
    expect(storedThemePreference(createMemoryStorage()).load()).toBe('classic');
  });

  it('falls back to the classic theme for one this version does not have', () => {
    expect(storedThemePreference(createMemoryStorage({ theme: 'neon' })).load()).toBe('classic');
  });

  it('reads back the theme it saved', () => {
    const storage = createMemoryStorage();
    storedThemePreference(storage).save('pixel');
    expect(storedThemePreference(storage).load()).toBe('pixel');
  });
});
