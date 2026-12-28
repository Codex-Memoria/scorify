import { describe, expect, it } from '@jest/globals';
import { veilBands } from '@/features/tour/utils/veilBands';

const window = { width: 360, height: 740 };

describe('veilBands', () => {
  it('dims the window above, below, left and right of the cut-out', () => {
    const bands = veilBands({ x: 100, y: 200, width: 120, height: 60 }, window);

    expect(bands).toEqual({
      top: { x: 0, y: 0, width: 360, height: 200 },
      bottom: { x: 0, y: 260, width: 360, height: 480 },
      left: { x: 0, y: 200, width: 100, height: 60 },
      right: { x: 220, y: 200, width: 140, height: 60 },
    });
  });

  it('covers the window but for the cut-out, with no overlap', () => {
    const cutOut = { x: 100, y: 200, width: 120, height: 60 };
    const { top, bottom, left, right } = veilBands(cutOut, window);

    const area = [top, bottom, left, right].reduce((sum, band) => sum + band.width * band.height, 0);

    expect(area).toBe(window.width * window.height - cutOut.width * cutOut.height);
  });

  it('leaves no band for a cut-out that reaches an edge', () => {
    const { top, left } = veilBands({ x: 0, y: 0, width: 100, height: 50 }, window);

    expect([top.height, left.width]).toEqual([0, 0]);
  });
});
