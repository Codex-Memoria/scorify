import { AccessibilityInfo } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useScreenReaderEnabled } from '@/ui/feedback/useScreenReaderEnabled';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useScreenReaderEnabled', () => {
  it('ignores an answer that comes once the screen is gone', async () => {
    let answer: (on: boolean) => void = () => undefined;
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const { result, unmount } = await renderHook(() => useScreenReaderEnabled());
    await unmount();

    await act(() => answer(true));

    expect(result.current).toBe(false);
  });
});
