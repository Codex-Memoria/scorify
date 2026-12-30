import { describe, expect, it } from '@jest/globals';
import { veilBands } from '@/features/tour/utils/veilBands';

const window = { width: 360, height: 740 };

describe('veilBands', () => {
  it('covers the window but for the cut-out, with no overlap', () => {
    const cutOut = { x: 100, y: 200, width: 120, height: 60 };
    const { top, bottom, left, right } = veilBands(cutOut, window);

    const area = [top, bottom, left, right].reduce((sum, band) => sum + band.width * band.height, 0);

    expect(area).toBe(window.width * window.height - cutOut.width * cutOut.height);
  });
});
