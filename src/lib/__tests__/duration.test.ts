import { describe, expect, it } from '@jest/globals';
import { durationParts, minutesBetween, spokenDuration, writtenDuration } from '@/lib/duration';

describe('minutesBetween', () => {
  it('rounds to whole minutes and never goes below one', () => {
    expect([minutesBetween(0, 90_000), minutesBetween(0, 10_000), minutesBetween(5_000, 5_000)]).toEqual([2, 1, 1]);
  });
});

const MINUTES_PER_DAY = 24 * 60;

describe('durationParts', () => {
  it('keeps minutes under an hour', () => {
    expect([0, 1, 59].map(durationParts)).toEqual([
      { unit: 'minutes', minutes: 0 },
      { unit: 'minutes', minutes: 1 },
      { unit: 'minutes', minutes: 59 },
    ]);
  });

  it('moves to hours and minutes from 1 h up to 23 h 59', () => {
    expect([60, 65, 23 * 60 + 59].map(durationParts)).toEqual([
      { unit: 'hours', hours: 1, minutes: 0 },
      { unit: 'hours', hours: 1, minutes: 5 },
      { unit: 'hours', hours: 23, minutes: 59 },
    ]);
  });

  it('moves to days and hours from 24 h, dropping the minutes', () => {
    expect([MINUTES_PER_DAY, 7 * MINUTES_PER_DAY + 19 * 60 + 40, 30 * MINUTES_PER_DAY].map(durationParts)).toEqual([
      { unit: 'days', days: 1, hours: 0 },
      { unit: 'days', days: 7, hours: 19 },
      { unit: 'days', days: 30, hours: 0 },
    ]);
  });
});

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

describe('spokenDuration', () => {
  const units = {
    minute: (count: number) => `${count} minute${count === 1 ? '' : 's'}`,
    hour: (count: number) => `${count} hour${count === 1 ? '' : 's'}`,
    day: (count: number) => `${count} day${count === 1 ? '' : 's'}`,
  };

  it('says the two units of the tier, and only the first when the second is zero', () => {
    expect(
      [0, 1, 59, 60, 65, 23 * 60 + 59, MINUTES_PER_DAY, 7 * MINUTES_PER_DAY + 19 * 60, 30 * MINUTES_PER_DAY].map((minutes) =>
        spokenDuration(minutes, units, ' and ')
      )
    ).toEqual([
      '0 minutes',
      '1 minute',
      '59 minutes',
      '1 hour',
      '1 hour and 5 minutes',
      '23 hours and 59 minutes',
      '1 day',
      '7 days and 19 hours',
      '30 days',
    ]);
  });
});
