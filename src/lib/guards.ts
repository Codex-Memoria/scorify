/** Type guards for values of unknown shape: parsed JSON, stored records, backup files. */

/** A record readable by key: neither null nor an array. */
export const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Any string, the empty one included. */
export const isString = (v: unknown): v is string => typeof v === 'string';

/** Finite numbers only: JSON has no NaN or Infinity, so either one means damaged data. */
export const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** A number of milliseconds a Date can hold (within 8.64e15 of the epoch): a larger one makes every date formatter throw or print NaN. */
export const isMoment = (v: unknown): v is number => isNumber(v) && !Number.isNaN(new Date(v).getTime());
