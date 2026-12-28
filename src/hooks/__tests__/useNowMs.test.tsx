import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useNowMs } from '@/hooks/useNowMs';
import { TestProviders } from '@/test/render';
import { resetRouter, setFocused } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

const DAY_MS = 24 * 60 * 60 * 1000;

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useNowMs', () => {
  it('keeps the time it read until the app comes back to the foreground', async () => {
    const start = testApp().clock.nowMs;
    const { result } = await renderHook(() => useNowMs(), { wrapper: TestProviders });
    testApp().clock.nowMs = start + DAY_MS;

    expect(result.current).toBe(start);
    await act(() => testApp().lifecycle.comeBack());
    expect(result.current).toBe(start + DAY_MS);
  });

  it('reads the time again when the screen gets the focus back', async () => {
    const start = testApp().clock.nowMs;
    const { result } = await renderHook(() => useNowMs(), { wrapper: TestProviders });
    await act(async () => setFocused(false));
    testApp().clock.nowMs = start + DAY_MS;

    expect(result.current).toBe(start);
    await act(async () => setFocused(true));
    expect(result.current).toBe(start + DAY_MS);
  });
});
