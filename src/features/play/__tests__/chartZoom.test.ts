import { describe, expect, it } from '@jest/globals';
import { roundsAxis } from '@/domain/stats/chart';
import type { PlotBox, ZoomLimits } from '@/features/play/utils/chartZoom';
import { doubleTapZoom, keptInPlot, withWholeValues, zoomLimits, zoomMatrix } from '@/features/play/utils/chartZoom';

/** A plot from 10 to 310 across and from 20 to 260 down the canvas. */
const PLOT: PlotBox = { left: 10, right: 310, top: 20, bottom: 260 };
const WHOLE = zoomMatrix(1, 0, 1, 0);
/** A game too short to zoom on its rounds, whose values may zoom up to 15 times. */
const SHORT_GAME: ZoomLimits = { rounds: 1, values: 15 };

describe('zoom limits', () => {
  it('lets a game of three rounds zoom on its values, though not on its rounds', () => {
    const limits = zoomLimits(roundsAxis('round', 3), 0, 60, 4);

    expect(limits.rounds).toBe(1);
    expect(limits.values).toBe(15);
  });

  it.each([
    [0, 60, 15],
    [0, 6000, 15],
    [-200, 1000, 3],
  ])('stops the values at four steps of what their labels write apart, 1 point or 100 from a thousand on: from %d to %d', (minV, maxV, expected) => {
    expect(zoomLimits(roundsAxis('cumul', 5), minV, maxV, 4).values).toBe(expected);
  });

  it('keeps values that already show four steps at the whole game', () => {
    expect(zoomLimits(roundsAxis('cumul', 5), 0, 3, 4).values).toBe(1);
  });
});

describe('zoom kept in the plot', () => {
  it('keeps a zoom on the values within its limit as it is', () => {
    expect(keptInPlot(zoomMatrix(1, 0, 4, -400), PLOT, SHORT_GAME)).toBeUndefined();
  });

  it('brings the values back to their limit and the rounds back to the whole game', () => {
    expect(keptInPlot(zoomMatrix(2, -100, 30, -3000), PLOT, SHORT_GAME)).toEqual(zoomMatrix(1, 0, 15, -3000));
  });

  it('never lets the values leave a gap above or below the plot', () => {
    // At 4 times, the plot's top stays covered up to a shift of 20 − 4 × 20 and its bottom from 260 − 4 × 260.
    expect(keptInPlot(zoomMatrix(1, 0, 4, 0), PLOT, SHORT_GAME)).toEqual(zoomMatrix(1, 0, 4, -60));
    expect(keptInPlot(zoomMatrix(1, 0, 4, -900), PLOT, SHORT_GAME)).toEqual(zoomMatrix(1, 0, 4, -780));
  });

  it('never zooms out past the whole game', () => {
    expect(keptInPlot(zoomMatrix(0.5, 80, 0.5, 70), PLOT, SHORT_GAME)).toEqual(WHOLE);
  });
});

describe('double tap', () => {
  it('zooms the values in around the finger in a game too short to zoom on its rounds', () => {
    expect(doubleTapZoom(WHOLE, 160, 140, PLOT, SHORT_GAME)).toEqual(zoomMatrix(1, 0, 2.5, -210));
  });

  it('zooms both axes in around the finger when both may', () => {
    expect(doubleTapZoom(WHOLE, 160, 140, PLOT, { rounds: 5, values: 15 })).toEqual(zoomMatrix(2.5, -240, 2.5, -210));
  });

  it('goes back to the whole game once the values alone are zoomed', () => {
    expect(doubleTapZoom(zoomMatrix(1, 0, 2.5, -210), 160, 140, PLOT, SHORT_GAME)).toEqual(WHOLE);
  });
});

describe('values zoom', () => {
  it('takes the values back to the whole game and leaves the rounds as they are', () => {
    expect(withWholeValues(zoomMatrix(3, -300, 2, -100))).toEqual(zoomMatrix(3, -300, 1, 0));
  });
});
