import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useGhostPress } from '@/ui/buttons/useGhostPress';

/** Whether each of the presses felt at `times` is a ghost, all handled at once. */
async function ghostsAmong(times: readonly (number | undefined)[]): Promise<boolean[]> {
  const { result } = await renderHook(() => useGhostPress());

  return times.map((at) => result.current({ nativeEvent: { timestamp: at } }));
}

describe('useGhostPress', () => {
  it('counts every press of a screen reader, which carries no time', async () => {
    expect(await ghostsAmong([undefined, undefined, 1000])).toEqual([false, false, false]);
  });
});
