import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Dimensions } from 'react-native';
import { renderHook } from '@testing-library/react-native';
import { atLargestText } from '@/test/atLargestText';
import { SPACE } from '@/theme/scale';
import { useFooterActionStyle } from '@/ui/layout/useFooterActionStyle';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useFooterActionStyle', () => {
  it('takes the room left beside the other actions, or at least its share of the footer’s inner width, never squeezed', async () => {
    const { result: fill } = await renderHook(() => useFooterActionStyle());
    const { result: share } = await renderHook(() => useFooterActionStyle(0.36));

    const innerWidth = Dimensions.get('window').width - 2 * SPACE.xl;
    expect([fill.current, share.current]).toEqual([{ flex: 1 }, { minWidth: innerWidth * 0.36, flexShrink: 0 }]);
  });

  it('sets no main-axis size once the actions are stacked', async () => {
    atLargestText();
    const { result: fill } = await renderHook(() => useFooterActionStyle());
    const { result: share } = await renderHook(() => useFooterActionStyle(0.36));

    expect([fill.current, share.current]).toEqual([undefined, undefined]);
  });
});
