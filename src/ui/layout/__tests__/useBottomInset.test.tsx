import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { withInsets } from '@/test/withInsets';
import { useBottomInset } from '@/ui/layout/useBottomInset';

/** The bottom inset kept clear on a phone whose bottom safe area is `bottom` points. */
async function insetWith(bottom: number): Promise<number> {
  const { result } = await renderHook(useBottomInset, { wrapper: withInsets({ bottom }) });
  return result.current;
}

describe('useBottomInset', () => {
  it('follows the home indicator of a phone that has one', async () => {
    expect(await insetWith(34)).toBe(34);
  });

  it('keeps 16 pt off the edge of a phone without one', async () => {
    expect(await insetWith(0)).toBe(16);
  });
});
