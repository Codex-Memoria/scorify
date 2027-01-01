import { describe, expect, it } from '@jest/globals';
import { isHeldOn } from '@/ui/keyboard/useKeyTouch';

describe('isHeldOn', () => {
  const wideKey = { width: 240, height: 56 };

  it.each([
    ['from one end of a wide key to the other', { x: 238, y: 30 }, true],
    ['a little past its edge', { x: 120, y: 70 }, true],
    ['well below it', { x: 120, y: 80 }, false],
    ['well before it', { x: -20, y: 30 }, false],
  ])('follows a finger that slid %s', (_where, finger, isHeld) => {
    expect(isHeldOn(wideKey, finger)).toBe(isHeld);
  });
});
