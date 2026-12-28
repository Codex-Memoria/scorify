import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useChartTransformState } from 'victory-native';

describe('chart zoom in tests', () => {
  it('keeps the zoom in shared values read with get and written with set, as Victory does', async () => {
    const { result } = await renderHook(() => useChartTransformState());
    const { matrix, offset } = result.current.state;

    expect(matrix.get()[0]).toBe(1);
    expect(offset.get()[0]).toBe(1);

    matrix.set([2, 0, 0, 5, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

    expect(matrix.get()[3]).toBe(5);
  });
});
