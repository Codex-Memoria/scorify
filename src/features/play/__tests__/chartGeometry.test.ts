import { describe, expect, it } from '@jest/globals';
import type { ChartMode } from '@/domain/stats/chart';
import { roundsAxis } from '@/domain/stats/chart';
import { lineYAt, roundAt, roundTicks } from '@/features/play/utils/chartGeometry';

const PLOT = { left: 10, right: 310 };

describe('round ticks, zoomed', () => {
  it('keeps a label when the view holds no whole round or no longer fits the axis', () => {
    expect(roundTicks({ first: 5, last: 4, step: 1 }, roundsAxis('round', 20))).toEqual([5]);
    // Seen from a longer game, as when the mode changes before the view is measured again.
    expect(roundTicks({ first: 1, last: 20, step: 5 }, roundsAxis('round', 3))).toEqual([1]);
  });
});

describe('round at a tap', () => {
  const at = (rounds: number, mode: ChartMode, fraction: number): number =>
    roundAt(PLOT.left + fraction * (PLOT.right - PLOT.left), PLOT, roundsAxis(mode, rounds));

  it.each([
    [0, 0],
    [1 / 6, 0],
    [1 / 3, 0],
    [2 / 3, 1],
    [1, 2],
  ])('never reads the round 0 of the running totals, its edge giving the first round: at %d of the plot, round %d', (fraction, expected) => {
    expect(at(3, 'cumul', fraction)).toBe(expected);
  });

  it('reads the only round of a single round', () => {
    expect(at(1, 'round', 1)).toBe(0);
    expect(at(1, 'cumul', 0)).toBe(0);
    expect(at(1, 'cumul', 1)).toBe(0);
  });

  it('reads the first round before the plot is measured', () => {
    expect(roundAt(100, { left: 0, right: 0 }, roundsAxis('cumul', 5))).toBe(0);
  });
});

describe('line height at x', () => {
  const line = [
    { x: 0, y: 100 },
    { x: 50, y: 0 },
    { x: 100, y: 40 },
  ];

  it('holds the first and the last point beyond the line', () => {
    expect(lineYAt(line, -10)).toBe(100);
    expect(lineYAt(line, 130)).toBe(40);
  });
});
