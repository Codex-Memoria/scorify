import { describe, expect, it } from '@jest/globals';
import { clampPoints, isFlexibleScore, scoreFieldTone } from '@/domain/game/scoreField';

describe('isFlexibleScore', () => {
  it('stays compact just under 8 000, either side of zero', () => {
    expect(isFlexibleScore(7999)).toBe(false);
    expect(isFlexibleScore(-7999)).toBe(false);
  });

  it('grows from 8 000, negative scores included', () => {
    expect(isFlexibleScore(8000)).toBe(true);
    expect(isFlexibleScore(-8000)).toBe(true);
    expect(isFlexibleScore(12450)).toBe(true);
  });

  it('stays compact for an unreadable score', () => {
    expect(isFlexibleScore(null)).toBe(false);
  });
});

describe('scoreFieldTone', () => {
  it('flags an unreadable score before anything else, then a negative one', () => {
    expect(scoreFieldTone(null, true)).toBe('invalid');
    expect(scoreFieldTone(-5, false)).toBe('negative');
  });

  it('marks a score that is not zero, or a field focused or crossing the target', () => {
    expect(scoreFieldTone(12, false)).toBe('marked');
    expect(scoreFieldTone(0, true)).toBe('marked');
    expect(scoreFieldTone(0, false)).toBe('plain');
  });
});

describe('clampPoints', () => {
  it('keeps typed points between 0 and the deal total', () => {
    expect(clampPoints('80', 162)).toBe(80);
    expect(clampPoints('200', 162)).toBe(162);
    expect(clampPoints('-5', 162)).toBe(0);
  });

  it('counts an empty or unreadable field as 0', () => {
    expect(clampPoints('', 162)).toBe(0);
    expect(clampPoints('12 points', 162)).toBe(0);
  });

  it('reads half points when asked', () => {
    expect(clampPoints('40,5', 91, { halves: true })).toBe(40.5);
    expect(clampPoints('91.5', 91, { halves: true })).toBe(91);
  });
});
