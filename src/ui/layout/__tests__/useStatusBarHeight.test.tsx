import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { withInsets } from '@/test/withInsets';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';

/** The status bar height on a phone whose top inset is `top` points. */
async function heightWithInset(top: number): Promise<number> {
  const { result } = await renderHook(useStatusBarHeight, { wrapper: withInsets({ top }) });
  return result.current;
}

describe('useStatusBarHeight', () => {
  it('follows the top inset of a phone with a notch', async () => {
    expect(await heightWithInset(47)).toBe(47);
  });

  it('keeps the classic 20 pt status bar where the phone reports no inset', async () => {
    expect(await heightWithInset(0)).toBe(20);
  });
});
