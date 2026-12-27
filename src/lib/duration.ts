import type { EpochMs } from './epoch';
import { formatList, pad2 } from './format';

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

/** Whole minutes from `startMs` to `endMs`, rounded and never below 1. */
export function minutesBetween(startMs: EpochMs, endMs: EpochMs): number {
  return Math.max(1, Math.round((endMs - startMs) / 60_000));
}

/** A length of time in its two largest useful units: minutes, hours and minutes from 1 h, days and hours from 24 h. */
export type DurationParts =
  | { readonly unit: 'minutes'; readonly minutes: number }
  | { readonly unit: 'hours'; readonly hours: number; readonly minutes: number }
  | { readonly unit: 'days'; readonly days: number; readonly hours: number };

/** The tier of `minutes` (whole, never negative): 47 is 47 min, 65 is 1 h 5, 11 240 is 7 d 19 h. */
export function durationParts(minutes: number): DurationParts {
  if (minutes < MINUTES_PER_HOUR) return { unit: 'minutes', minutes };
  if (minutes < MINUTES_PER_DAY) return { unit: 'hours', hours: Math.floor(minutes / MINUTES_PER_HOUR), minutes: minutes % MINUTES_PER_HOUR };
  return { unit: 'days', days: Math.floor(minutes / MINUTES_PER_DAY), hours: Math.floor((minutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR) };
}

/** A language's short unit marks, as « min », « h » and « j » in French. */
export interface WrittenDurationUnits {
  readonly minute: string;
  readonly hour: string;
  readonly day: string;
}

/** "47 min", "3 h 05" (padded minutes, as on a clock), "7 j 19 h"; `units` are the language's marks. */
export function writtenDuration(minutes: number, units: Readonly<WrittenDurationUnits>): string {
  const parts = durationParts(minutes);
  switch (parts.unit) {
    case 'minutes':
      return `${parts.minutes} ${units.minute}`;
    case 'hours':
      return `${parts.hours} ${units.hour} ${pad2(parts.minutes)}`;
    case 'days':
      return `${parts.days} ${units.day} ${parts.hours} ${units.hour}`;
  }
}

/** A language's unit words, each counted with its own plural: « 1 heure », « 3 heures ». */
export interface SpokenDurationUnits {
  readonly minute: (count: number) => string;
  readonly hour: (count: number) => string;
  readonly day: (count: number) => string;
}

/** "47 minutes", "3 heures et 5 minutes", "7 jours et 19 heures"; a zero second unit is left out. `and` includes its spaces. */
export function spokenDuration(minutes: number, units: Readonly<SpokenDurationUnits>, and: string): string {
  const parts = durationParts(minutes);
  switch (parts.unit) {
    case 'minutes':
      return units.minute(parts.minutes);
    case 'hours':
      return formatList(parts.minutes === 0 ? [units.hour(parts.hours)] : [units.hour(parts.hours), units.minute(parts.minutes)], and);
    case 'days':
      return formatList(parts.hours === 0 ? [units.day(parts.days)] : [units.day(parts.days), units.hour(parts.hours)], and);
  }
}
