import { describe, expect, it } from '@jest/globals';
import app from '../../../app.json';
import { LOCALES } from '@/lib/format';

describe('supported locales', () => {
  it('declare every language the app speaks to the phone, for its per-app language setting', () => {
    const plugin = app.expo.plugins.find((p) => Array.isArray(p) && p[0] === 'expo-localization');
    expect(plugin).toEqual(['expo-localization', { supportedLocales: [...LOCALES] }]);
  });
});
