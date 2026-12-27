/** `value`, or a thrown error naming what the test expected to find, where `!` would hide it. */
export function required<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`${what} is missing`);
  return value;
}

/** `N` items of `T`, as a tuple type. */
export type Tuple<T, N extends number, R extends readonly T[] = []> = R['length'] extends N ? R : Tuple<T, N, readonly [...R, T]>;

/** The first `count` items of `list` as a tuple to destructure, or a thrown error naming `what` when there are fewer. */
export function firstOf<T, N extends number>(list: readonly T[], count: N, what: string): Tuple<T, N> {
  if (list.length < count) throw new Error(`${what}: ${count} expected, ${list.length} found`);
  // The slice holds exactly `count` items, the tuple's length.
  return list.slice(0, count) as Tuple<T, N>;
}
