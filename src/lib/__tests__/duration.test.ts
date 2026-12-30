import { describe, expect, it } from '@jest/globals';
import { minutesBetween, writtenDuration } from '@/lib/duration';

describe('minutesBetween', () => {
  it('rounds to whole minutes and never goes below one', () => {
    expect([minutesBetween(0, 90_000), minutesBetween(0, 10_000), minutesBetween(5_000, 5_000)]).toEqual([2, 1, 1]);
  });
});

const MINUTES_PER_DAY = 24 * 60;

describe('writtenDuration', () => {
  const units = { minute: 'min', hour: 'h', day: 'j' };

  it('reads minutes, hours with padded minutes, then days and hours', () => {
    expect([0, 47, 60, 65, 23 * 60 + 59, MINUTES_PER_DAY, 7 * MINUTES_PER_DAY + 19 * 60].map((minutes) => writtenDuration(minutes, units))).toEqual([
      '0 min',
      '47 min',
      '1 h 00',
      '1 h 05',
      '23 h 59',
      '1 j 0 h',
      '7 j 19 h',
    ]);
  });
});
