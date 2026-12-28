import { AccessibilityInfo } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useScreenReaderEnabled } from '@/ui/feedback/useScreenReaderEnabled';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useScreenReaderEnabled', () => {
  it('follows the screen reader as it is turned on and off', async () => {
    let changed: (on: boolean) => void = () => undefined;
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValueOnce(true);
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
      changed = handler;
      return { remove: () => undefined };
    });
    const { result } = await renderHook(() => useScreenReaderEnabled());
    await waitFor(() => expect(result.current).toBe(true));

    await act(() => changed(false));

    expect(result.current).toBe(false);
  });

  it('ignores an answer that comes once the screen is gone', async () => {
    let answer: (on: boolean) => void = () => undefined;
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const { result, unmount } = await renderHook(() => useScreenReaderEnabled());
    await unmount();

    await act(() => answer(true));

    expect(result.current).toBe(false);
  });
});
