import { describe, expect, it } from '@jest/globals';
import { elapsedMinutes } from '@/domain/game/elapsed';

const MINUTE_MS = 60_000;

describe('elapsedMinutes', () => {
  it('counts whole minutes since the start', () => {
    expect(elapsedMinutes(0, 47 * MINUTE_MS + 59_999)).toBe(47);
    expect(elapsedMinutes(1_000, 1_000)).toBe(0);
  });

  it('stays at zero when the clock stepped back', () => {
    expect(elapsedMinutes(5 * MINUTE_MS, 0)).toBe(0);
  });
});
