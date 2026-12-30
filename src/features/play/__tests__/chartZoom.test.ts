import { describe, expect, it } from '@jest/globals';
import { roundsAxis } from '@/domain/stats/chart';
import type { PlotBox, ZoomLimits } from '@/features/play/utils/chartZoom';
import { doubleTapZoom, zoomLimits, zoomMatrix } from '@/features/play/utils/chartZoom';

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
});

describe('double tap', () => {
  it('goes back to the whole game once the values alone are zoomed', () => {
    expect(doubleTapZoom(zoomMatrix(1, 0, 2.5, -210), 160, 140, PLOT, SHORT_GAME)).toEqual(WHOLE);
  });
});
