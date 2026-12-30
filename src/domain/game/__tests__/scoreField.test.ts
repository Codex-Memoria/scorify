import { describe, expect, it } from '@jest/globals';
import { clampPoints } from '@/domain/game/scoreField';

describe('clampPoints', () => {
  it('counts an empty or unreadable field as 0', () => {
    expect(clampPoints('', 162)).toBe(0);
    expect(clampPoints('12 points', 162)).toBe(0);
  });
});
