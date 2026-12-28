import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useLatestState } from '@/hooks/useLatestState';

describe('useLatestState', () => {
  it('gives the value last set before it is drawn', async () => {
    const { result } = await renderHook(() => useLatestState(() => 1));
    const { drawn, latest, set } = result.current;

    await act(() => {
      set(latest() + 1);
      set(latest() + 1);
      expect(drawn).toBe(1);
      expect(latest()).toBe(3);
    });

    expect(result.current.drawn).toBe(3);
  });
});
