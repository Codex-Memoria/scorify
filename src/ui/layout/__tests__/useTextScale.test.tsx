import { Dimensions } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { textScaleOf, useTextScale } from '@/ui/layout/useTextScale';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('textScaleOf', () => {
  it('steps up as the usable width falls under 320 then 240 dp (decision 0014)', () => {
    expect([textScaleOf(360, 1), textScaleOf(360, 1.3), textScaleOf(360, 1.5), textScaleOf(360, 1.6), textScaleOf(360, 2)]).toEqual([
      'regular',
      'large',
      'large',
      'largest',
      'largest',
    ]);
  });

  it('keeps the reference layout on a wide phone at ×1.3, and gives a narrow one the large layout at ×1', () => {
    expect(textScaleOf(440, 1.3)).toBe('regular');
    expect(textScaleOf(319, 1)).toBe('large');
  });

  it('gives a window under 360 dp the large layout at least, whatever the text size (Android display size)', () => {
    expect([textScaleOf(359, 1), textScaleOf(340, 0.85), textScaleOf(320, 1), textScaleOf(359, 1.6)]).toEqual(['large', 'large', 'large', 'largest']);
    expect(textScaleOf(360, 1)).toBe('regular');
  });
});

describe('useTextScale', () => {
  it('follows the window and the phone’s text size', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 360, height: 740, scale: 3, fontScale: 2 });
    const { result } = await renderHook(() => useTextScale());
    expect(result.current).toBe('largest');
  });
});
