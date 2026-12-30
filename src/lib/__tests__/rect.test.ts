import { describe, expect, it } from '@jest/globals';
import { clipRect, relativeRect } from '@/lib/rect';

describe('relativeRect', () => {
  it('moves a window rectangle into the coordinates of a frame that does not start at the window origin', () => {
    expect(relativeRect({ x: 300, y: 120, width: 60, height: 50 }, { x: 0, y: -36 })).toEqual({ x: 300, y: 156, width: 60, height: 50 });
  });
});

describe('clipRect', () => {
  const window = { width: 360, height: 640 };

  it('cuts the part that sticks out of the window', () => {
    expect(clipRect({ x: -10, y: 600, width: 400, height: 100 }, window)).toEqual({ x: 0, y: 600, width: 360, height: 40 });
  });
});
