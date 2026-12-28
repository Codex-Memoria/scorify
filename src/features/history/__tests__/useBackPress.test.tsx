import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useBackPress } from '@/features/history/hooks/useBackPress';
import { installBackButton } from '@/test/backButton';
import { resetRouter, setFocused } from '@/test/router';

const backButton = installBackButton();

beforeEach(() => {
  resetRouter();
});

describe('useBackPress', () => {
  it('takes the back button while active, running its action instead of leaving', async () => {
    let backs = 0;
    await renderHook(() => useBackPress(true, () => void (backs += 1)));

    const isTaken = backButton.press();

    expect(isTaken).toBe(true);
    expect(backs).toBe(1);
  });

  it('leaves the back button alone while not active', async () => {
    let backs = 0;
    await renderHook(() => useBackPress(false, () => void (backs += 1)));

    const isTaken = backButton.press();

    expect(isTaken).toBe(false);
    expect(backs).toBe(0);
  });

  it('gives the back button up once no longer active', async () => {
    const { rerender } = await renderHook((props: Readonly<{ isActive: boolean }>) => useBackPress(props.isActive, () => undefined), {
      initialProps: { isActive: true },
    });

    await rerender({ isActive: false });

    expect(backButton.press()).toBe(false);
  });

  it('leaves the back button alone while its screen is not focused, as a tab kept mounted behind another', async () => {
    await renderHook(() => useBackPress(true, () => undefined));

    await act(() => setFocused(false));

    expect(backButton.press()).toBe(false);
  });
});
