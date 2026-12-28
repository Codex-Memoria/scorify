import { describe, expect, it } from '@jest/globals';
import { clipRect, padRect, relativeRect } from '@/lib/rect';

describe('relativeRect', () => {
  it('moves a window rectangle into the coordinates of a frame that does not start at the window origin', () => {
    expect(relativeRect({ x: 300, y: 120, width: 60, height: 50 }, { x: 0, y: -36 })).toEqual({ x: 300, y: 156, width: 60, height: 50 });
  });
});

describe('padRect', () => {
  it('grows a rectangle by the padding on every side', () => {
    expect(padRect({ x: 10, y: 20, width: 100, height: 50 }, 8)).toEqual({ x: 2, y: 12, width: 116, height: 66 });
  });
});

describe('clipRect', () => {
  const window = { width: 360, height: 640 };

  it('keeps a rectangle that lies inside the window', () => {
    const inside = { x: 10, y: 20, width: 100, height: 50 };

    expect(clipRect(inside, window)).toEqual(inside);
  });

  it('cuts the part that sticks out of the window', () => {
    expect(clipRect({ x: -10, y: 600, width: 400, height: 100 }, window)).toEqual({ x: 0, y: 600, width: 360, height: 40 });
  });

  it('is empty for a rectangle outside the window', () => {
    const clipped = clipRect({ x: 0, y: 700, width: 100, height: 50 }, window);

    expect(clipped.height).toBe(0);
  });
});
