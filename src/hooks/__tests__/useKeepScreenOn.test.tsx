import { beforeEach, describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { KEEP_SCREEN_ON } from '@/domain/preferences';
import { useKeepScreenOn } from '@/hooks/useKeepScreenOn';
import { TestProviders } from '@/test/render';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

describe('useKeepScreenOn', () => {
  it('holds the screen while the game is played, and lets it go when the screen is left', async () => {
    const { unmount } = await renderHook(() => useKeepScreenOn(true), { wrapper: TestProviders });
    expect(testApp().screen.state.held).toBe(true);

    await unmount();

    expect(testApp().screen.state.held).toBe(false);
  });

  it('leaves the screen alone when the setting is off', async () => {
    testApp().services.preferences.set(KEEP_SCREEN_ON.key, 'off');

    await renderHook(() => useKeepScreenOn(true), { wrapper: TestProviders });

    expect(testApp().screen.state.held).toBe(false);
  });
});
