import { isMoment, isNumber, isObject, isString } from '@/lib/guards';

/**
 * The reading of a record of unknown shape: JSON can be damaged, written by hand or come from another version, so a
 * record is rebuilt field by field, and either decodes to its type or is refused with the path of the field at fault.
 * A key no reader takes refuses it too: rewriting the record would erase what a newer version stored there (decision 0034).
 */

/** A record read back: the value, or the refusal naming the field that did not decode. */
export type Decoded<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: Error };

/** The value read from JSON text, or the parser's error. */
export type JsonResult = Decoded<unknown>;

/** Thrown inside this module when a field does not decode; its message names the field and why, never its value. */
export class Refused extends Error {
  constructor(
    readonly reason: string,
    readonly path = ''
  ) {
    super(path ? `${path}: ${reason}` : reason);
    this.name = 'Refused';
  }

  /** The same refusal seen from the enclosing record, where the field sits under `key`. */
  under(key: string | number): Refused {
    const step = typeof key === 'number' ? `[${key}]` : key;
    const rest = this.path === '' || this.path.startsWith('[') ? this.path : `.${this.path}`;
    return new Refused(this.reason, `${step}${rest}`);
  }
}

/** A record being rebuilt, which tells the keys its readers took from those left unread. */
export interface Fields {
  /** The value at `key`, now one of the keys read. */
  readonly get: (key: string) => unknown;
  /** The first key of the record no reader took, if any. */
  readonly firstUnread: () => string | undefined;
}

function createFields(record: Readonly<Record<string, unknown>>): Fields {
  const taken = new Set<string>();

  return {
    get: (key) => {
      taken.add(key);
      return record[key];
    },
    firstUnread: () => Object.keys(record).find((key) => !taken.has(key)),
  };
}

const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';
const isList = (v: unknown): v is readonly unknown[] => Array.isArray(v);

/** Reads a value that `guard` accepts, or refuses the record for `reason`. */
export const read =
  <T>(guard: (v: unknown) => v is T, reason: string) =>
  (v: unknown): T => {
    if (!guard(v)) throw new Refused(reason);
    return v;
  };

/** A whole number of at least `min`, and at most `max` when given, or the record is refused. */
export const readWhole = (min: number, max?: number): ((v: unknown) => number) =>
  read(
    (v): v is number => isNumber(v) && Number.isInteger(v) && v >= min && (max === undefined || v <= max),
    max === undefined ? `not a whole number of at least ${min}` : `not a whole number from ${min} to ${max}`
  );

/** Any text. */
export const readString = read(isString, 'not text');
/** A name: screens treat an empty one as no name at all. */
export const readName = read((v): v is string => isString(v) && v.trim() !== '', 'not a name');
/** An id records are keyed by: any text but an Object property name, which a lookup would find on every record. */
export const readKey = read((v): v is string => isString(v) && !(v in Object.prototype), 'not a usable id');
/** A finite number. */
export const readNumber = read(isNumber, 'not a number');
/** A moment a calendar can hold. */
export const readMoment = read(isMoment, 'not a date');
/** A number above 0. */
export const readPositive = read((v): v is number => isNumber(v) && v > 0, 'not above 0');
/** True or false. */
export const readBoolean = read(isBoolean, 'not true or false');
/** A record: neither null nor a list. */
export const readObject = read(isObject, 'not a record');
/** A list, its items still unread. */
export const readList = read(isList, 'not a list');

/** One of `values`, or the record is refused. */
export const oneOf =
  <T extends string | number>(...values: readonly T[]) =>
  (v: unknown): T => {
    const value = values.find((x) => x === v);
    if (value === undefined) throw new Refused(`not one of ${values.join(', ')}`);
    return value;
  };

/** A key of `table`, or the record is refused. */
export const keyOf = <K extends string>(table: Readonly<Record<K, unknown>>): ((v: unknown) => K) =>
  read((v): v is K => isString(v) && Object.hasOwn(table, v), 'not a value this version knows');

/** What `decode` reads, with a refusal inside it located under `key`. */
export function at<T>(key: string | number, decode: () => T): T {
  try {
    return decode();
  } catch (e) {
    if (e instanceof Refused) throw e.under(key);
    throw e;
  }
}

/** The record `v`, its keys left free to read: for titles, the key-value drafts and the ledger, which decision 0034 leaves out. */
export const fieldsOf = (v: unknown): Fields => createFields(readObject(v));

/** What `build` rebuilds from the record `v`, which is refused when it holds a key `build` never read (decision 0034). */
export function recordOf<T>(v: unknown, build: (record: Fields) => T): T {
  const record = fieldsOf(v);
  const value = build(record);
  const unread = record.firstUnread();
  if (unread !== undefined) throw new Refused('not a field this version knows', unread);
  return value;
}

/** `record[key]` decoded; a refusal names the key. */
export const field = <T>(record: Fields, key: string, decode: (v: unknown) => T): T => at(key, () => decode(record.get(key)));

/** The list at `record[key]` with each item decoded; a refusal names the key and the item's position. */
export const listOf = <T>(record: Fields, key: string, decode: (v: unknown) => T): T[] =>
  at(key, () => readList(record.get(key)).map((v, i) => at(i, () => decode(v))));

/**
 * `record[key]` decoded, as a one-field object to spread, or no field when it is left out: a decoded
 * record has the shape of the one written. JSON written by hand may hold null for it: read as left out.
 */
export function optional<K extends string, T>(record: Fields, key: K, decode: (v: unknown) => T): Partial<Record<K, T>> {
  const v = record.get(key);
  const fields: Partial<Record<K, T>> = {};
  if (v !== undefined && v !== null) fields[key] = at(key, () => decode(v));
  return fields;
}

/** `decode` applied to `v`, or the refusal; any other error is a bug and propagates. */
export function decoded<T>(decode: (v: unknown) => T, v: unknown): Decoded<T> {
  try {
    return { ok: true, value: decode(v) };
  } catch (e) {
    if (e instanceof Refused) return { ok: false, error: e };
    throw e;
  }
}

/**
 * Parses JSON text; damaged text gives an error for the caller to record. The parser's own error is
 * left out: V8's message quotes the text it read, which may hold names or scores.
 */
export function parseJson(text: string): JsonResult {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, error: new SyntaxError(`Text of ${text.length} characters is not JSON`) };
  }
}

/** `decode` applied to the JSON in `raw`; damaged text is an error for `what`, with the parser's error as its cause. */
export function decodeStored<T>(raw: string, what: string, decode: (v: unknown) => T): Decoded<T> {
  const json = parseJson(raw);
  if (!json.ok) return { ok: false, error: new Error(`${what} is not JSON`, { cause: json.error }) };
  return decoded(decode, json.value);
}

/** Decodes every item of the list `name`, keeping the good ones; each refusal is located as `name[i].field`. */
export function decodeAll<T>(name: string, items: readonly unknown[], decode: (v: unknown) => Decoded<T>): { items: T[]; refused: Error[] } {
  const kept: T[] = [];
  const refused: Error[] = [];
  items.forEach((v, i) => {
    const item = decode(v);
    if (item.ok) kept.push(item.value);
    else refused.push(item.error instanceof Refused ? item.error.under(i).under(name) : item.error);
  });
  return { items: kept, refused };
}
