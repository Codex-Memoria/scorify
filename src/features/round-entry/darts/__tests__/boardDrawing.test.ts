import { describe, expect, it } from '@jest/globals';
import { bandPath, centredTextY, polar } from '@/features/round-entry/darts/utils/boardPaths';
import { segmentColor } from '@/features/round-entry/darts/utils/segmentColor';
import { classic } from '@/theme/themes';

const board = classic.colors.dartboard;
const ORIGIN = { x: 0, y: 0 };

describe('polar and bandPath', () => {
  it('measure clockwise from the top, y pointing down', () => {
    expect(polar(ORIGIN, 10, 90).x).toBeCloseTo(10);
    expect(polar(ORIGIN, 10, 0).y).toBeCloseTo(-10);
  });

  it('draw a band from its outer arc to its inner one', () => {
    expect(bandPath(ORIGIN, { inner: 1, outer: 2 }, { fromDeg: 0, toDeg: 90 })).toMatch(/^M0 -2 A2 2 0 0 1 2 .+A1 1 0 0 0 .+Z$/);
  });

  it('centre a line of digits on its point', () => {
    expect(centredTextY(100, 12)).toBe(104);
  });
});

describe('segmentColor', () => {
  it('paints 20 and every other sector dark with red rings, the others light with green rings', () => {
    expect([segmentColor(board, 20, 'single'), segmentColor(board, 20, 'triple')]).toEqual([board.dark, board.red]);
    expect([segmentColor(board, 1, 'single'), segmentColor(board, 1, 'double')]).toEqual([board.light, board.green]);
  });

  it.each([
    { sector: 18, colours: [board.dark, board.red] },
    { sector: 4, colours: [board.light, board.green] },
    { sector: 13, colours: [board.dark, board.red] },
    { sector: 6, colours: [board.light, board.green] },
  ])('colours sector $sector by its place round the board, not by its number', ({ sector, colours }) => {
    expect([segmentColor(board, sector, 'single'), segmentColor(board, sector, 'double')]).toEqual(colours);
  });

  it('refuses a number the board does not have', () => {
    expect(() => segmentColor(board, 25, 'single')).toThrow('25 is not a number of the board');
  });
});
