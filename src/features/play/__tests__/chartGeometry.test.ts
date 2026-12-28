import type { Matrix4 } from '@shopify/react-native-skia';
import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { ChartMode, RoundsAxis } from '@/domain/stats/chart';
import { roundsAxis } from '@/domain/stats/chart';
import {
  leaderLast,
  lineYAt,
  MAX_ROUND_LABELS,
  plotSeries,
  roundAt,
  roundsInView,
  roundTicks,
  seatLines,
  unzoomedX,
  wholeAxisInView,
  zoomedX,
  zoomedY,
} from '@/features/play/utils/chartGeometry';
import { zoomMatrix } from '@/features/play/utils/chartZoom';

const seat = (id: string) => ({ id: toParticipantId(id), guestName: id, color: 0 });

/** A zoom on the rounds' axis alone: x' = by × x + shift. */
const zoom = (by: number, shift: number) => zoomMatrix(by, shift, 1, 0);

/**
 * Skia's row-major 4×4 matrix (Matrix4.ts: translation at 3 and 7) written out in full, so the layout the
 * chart reads is pinned apart from zoomMatrix, which every other test builds with: x' = 2.5 x − 150, y' = 2 y − 100.
 */
const SKIA_ZOOM: Matrix4 = [2.5, 0, 0, -150, 0, 2, 0, -100, 0, 0, 1, 0, 0, 0, 0, 1];

describe('zoomed points', () => {
  it('moves a plot x by the zoom and its shift, the drawing itself left unscaled', () => {
    expect(zoomedX(100, SKIA_ZOOM)).toBe(100);
    expect(zoomedX(40, SKIA_ZOOM)).toBe(-50);
  });

  it('moves a plot y by the zoom on the values, the rounds left alone', () => {
    expect(zoomedY(80, SKIA_ZOOM)).toBe(60);
    expect(zoomedY(80, zoom(2.5, -150))).toBe(80);
  });

  it('leaves x where it is at the whole game', () => {
    expect(zoomedX(73, zoom(1, 0))).toBe(73);
  });
});

describe('seat lines', () => {
  it("draws the leader's line last, the others in seat order", () => {
    const [a, b, c] = [seat('a'), seat('b'), seat('c')];
    const lines = seatLines([a, b, c], [[1], [2], [3]]);

    expect(leaderLast(lines, b.id).map((l) => l.seat.id)).toEqual(['a', 'c', 'b']);
    expect(leaderLast(lines, undefined).map((l) => l.points)).toEqual([[1], [2], [3]]);
  });
});

describe('plotSeries', () => {
  const [a, b] = [seat('a'), seat('b')];
  const game = {
    participants: [a, b],
    rounds: [
      { index: 1, scores: { [a.id]: 30, [b.id]: -20 } },
      { index: 2, scores: { [a.id]: 40, [b.id]: 10 } },
    ],
    rulesSnapshot: { targetScore: 200 },
  };

  it('runs the axis from below zero up to a round value past the target for the running totals', () => {
    expect(plotSeries(game, 'cumul')).toMatchObject({
      series: [
        [0, 30, 70],
        [0, -20, -10],
      ],
      axis: { first: 0, last: 2 },
      target: 200,
      minV: -20,
    });
    expect(plotSeries(game, 'cumul').maxV).toBeGreaterThanOrEqual(200);
  });

  it('leaves the target out of the points per round', () => {
    expect(plotSeries(game, 'round')).toMatchObject({
      series: [
        [30, 40],
        [-20, 10],
      ],
      axis: { first: 1, last: 2 },
      target: undefined,
    });
  });
});

const PLOT = { left: 10, right: 310 };

/** The zoom that lays the rounds `from` to `to` on the whole plot of an axis. */
function zoomOn(from: number, to: number, axis: RoundsAxis): Matrix4 {
  const [lo, hi] = axis.domain;
  const by = (hi - lo) / (to - from);
  const leftOfFrom = PLOT.left + ((from - lo) / (hi - lo)) * (PLOT.right - PLOT.left);
  return zoom(by, PLOT.left - by * leftOfFrom);
}

/** The rounds labelled with the whole game in view. */
function wholeTicks(mode: ChartMode, rounds: number): number[] {
  const axis = roundsAxis(mode, rounds);
  return roundTicks(roundsInView(zoom(1, 0), PLOT, axis), axis);
}

/** The rounds labelled with the rounds `from` to `to` in view. */
function ticksOn(mode: ChartMode, rounds: number, from: number, to: number): number[] {
  const axis = roundsAxis(mode, rounds);
  return roundTicks(roundsInView(zoomOn(from, to, axis), PLOT, axis), axis);
}

describe('round ticks, whole game in view', () => {
  it.each([
    [1, [0, 1]],
    [2, [0, 1, 2]],
    [3, [0, 1, 2, 3]],
    [7, [0, 2, 4, 6]],
    [8, [0, 2, 4, 6, 8]],
    [20, [0, 5, 10, 15, 20]],
  ])('labels whole rounds from 0 for the running totals of %i rounds', (rounds, expected) => {
    expect(wholeTicks('cumul', rounds)).toEqual(expected);
  });

  it.each([
    [1, [1]],
    [2, [1, 2]],
    [3, [1, 2, 3]],
    [7, [1, 2, 3, 4, 5, 6, 7]],
    [8, [2, 4, 6, 8]],
    [20, [5, 10, 15, 20]],
  ])('labels whole rounds from 1 for the points of %i rounds', (rounds, expected) => {
    expect(wholeTicks('round', rounds)).toEqual(expected);
  });

  it('labels the whole game before the plot is measured', () => {
    const axis = roundsAxis('round', 20);

    expect(roundsInView(zoom(1, 0), { left: 0, right: 0 }, axis)).toEqual(wholeAxisInView(axis));
  });
});

describe('round ticks, zoomed', () => {
  it.each<[ChartMode, number, number, number, number[]]>([
    ['round', 20, 2, 4, [2, 3, 4]],
    ['round', 20, 1.5, 3.5, [2, 3]],
    ['round', 3, 2, 3, [2, 3]],
    ['cumul', 3, 0.5, 2.5, [1, 2]],
  ])('labels the whole rounds in view, never a half round: %s of %i rounds from %d to %d', (mode, rounds, from, to, expected) => {
    expect(ticksOn(mode, rounds, from, to)).toEqual(expected);
  });

  it('keeps a round on either edge of the plot in view, whatever the zoom and pan', () => {
    for (let rounds = 3; rounds <= 40; rounds++) {
      for (let from = 1; from <= rounds - 2; from++) {
        const to = Math.min(from + 4, rounds);

        expect(ticksOn('round', rounds, from, to)).toEqual(Array.from({ length: to - from + 1 }, (_, i) => from + i));
      }
    }
  });

  it.each([
    [3, 22, [5, 10, 15, 20]],
    [4, 23, [5, 10, 15, 20]],
    [6, 25, [10, 15, 20, 25]],
  ])('thins the labels of a wide view onto the same grid wherever it is panned: rounds %d to %d of 60', (from, to, expected) => {
    expect(ticksOn('round', 60, from, to)).toEqual(expected);
  });

  it('labels some whole rounds, at most the limit, at any zoom and pan', () => {
    for (const mode of ['cumul', 'round'] as const) {
      for (let rounds = 1; rounds <= 40; rounds++) {
        const axis = roundsAxis(mode, rounds);
        const [lo, hi] = axis.domain;
        // From the whole game down to the three rounds a pinch stops at, panned in quarter rounds.
        const widths = [hi - lo, 7, 3.5, 2].filter((width) => width <= hi - lo && width >= Math.min(2, hi - lo));
        for (const width of widths) {
          for (let from = lo; from + width <= hi; from += 0.25) {
            const ticks = ticksOn(mode, rounds, from, from + width);

            expect(ticks.length).toBeGreaterThanOrEqual(1);
            expect(ticks.length).toBeLessThanOrEqual(MAX_ROUND_LABELS);
            expect(ticks.every((t) => Number.isInteger(t) && t >= axis.first && t <= axis.last)).toBe(true);
          }
        }
      }
    }
  });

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
    [0.5, 1],
    [1, 2],
  ])('reads the round nearest to the finger, 0-based: at %d of the plot, round %d', (fraction, expected) => {
    expect(at(3, 'round', fraction)).toBe(expected);
  });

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

  it('reads the round under the finger through the zoom', () => {
    const axis = roundsAxis('round', 20);
    const zoomed = zoomOn(10, 12, axis);
    const plotX = unzoomedX(PLOT.left + 0.5 * (PLOT.right - PLOT.left), zoomed);

    expect(roundAt(plotX, PLOT, axis)).toBe(10);
  });
});

describe('line height at x', () => {
  const line = [
    { x: 0, y: 100 },
    { x: 50, y: 0 },
    { x: 100, y: 40 },
  ];

  it('reads a line between its points, so an end mark faces the line where the plot cuts it', () => {
    expect(lineYAt(line, 25)).toBe(50);
    expect(lineYAt(line, 75)).toBe(20);
  });

  it('holds the first and the last point beyond the line', () => {
    expect(lineYAt(line, -10)).toBe(100);
    expect(lineYAt(line, 130)).toBe(40);
  });

  it('has no height without points', () => {
    expect(lineYAt([], 10)).toBeUndefined();
  });
});

describe('unzoomed x', () => {
  it('gives back the plot x a zoomed x stands for', () => {
    const rounds = zoom(2.5, -150);

    expect(unzoomedX(zoomedX(40, rounds), rounds)).toBe(40);
    expect(unzoomedX(100, rounds)).toBe(100);
  });
});
