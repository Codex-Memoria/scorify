import { describe, expect, it } from '@jest/globals';
import { HAPTICS, KEEP_SCREEN_ON, preferenceValue } from '@/domain/preferences';
import { createTestApp } from '@/test/testApp';

describe('preferences', () => {
  it('remembers a preference in the store and in storage', () => {
    const app = createTestApp();

    app.services.preferences.set(HAPTICS.key, 'off');

    expect(preferenceValue(HAPTICS, app.store.getState().preferences[HAPTICS.key])).toBe('off');
    expect(app.storage.values.get(HAPTICS.key)).toBe('off');
  });

  it('puts the stored preferences into the store at launch, the others keeping their default', () => {
    const app = createTestApp();
    app.storage.set(HAPTICS.key, 'off');

    app.services.preferences.load();

    const { preferences } = app.store.getState();
    expect(preferenceValue(HAPTICS, preferences[HAPTICS.key])).toBe('off');
    expect(preferenceValue(KEEP_SCREEN_ON, preferences[KEEP_SCREEN_ON.key])).toBe(KEEP_SCREEN_ON.fallback);
  });
});
