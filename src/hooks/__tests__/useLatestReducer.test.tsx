import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useLatestReducer } from '@/hooks/useLatestReducer';

const add = (total: number, points: number): number => total + points;

describe('useLatestReducer', () => {
  it('applies each action to the one before it, and gives the state they make before it is drawn', async () => {
    const { result } = await renderHook(() => useLatestReducer(add, 1));
    const { drawn, latest, dispatch } = result.current;

    await act(() => {
      expect([dispatch(2), dispatch(3)]).toEqual([3, 6]);
      expect(drawn).toBe(1);
      expect(latest()).toBe(6);
    });

    expect(result.current.drawn).toBe(6);
  });
});
