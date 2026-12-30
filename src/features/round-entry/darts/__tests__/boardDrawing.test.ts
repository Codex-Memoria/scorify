import { describe, expect, it } from '@jest/globals';
import { bandPath, centredTextY } from '@/features/round-entry/darts/utils/boardPaths';
import { segmentColor } from '@/features/round-entry/darts/utils/segmentColor';
import { classic } from '@/theme/themes';

const board = classic.colors.dartboard;
const ORIGIN = { x: 0, y: 0 };

describe('polar and bandPath', () => {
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
});
