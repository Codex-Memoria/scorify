/** Helpers over arrays; none of them changes the array it is given. */

/** Moves the item at `index` one place up (-1) or down (+1); returns `list` itself when the move would leave the list. */
export function moveItem<T>(list: readonly T[], index: number, direction: -1 | 1): readonly T[] {
  const target = index + direction;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return list;
  const next = [...list];
  next.splice(target, 0, ...next.splice(index, 1));
  return next;
}

/** Whether `list` holds the items of `of`, each exactly once, in any order. */
export function isPermutation<T>(list: readonly T[], of: readonly T[]): boolean {
  const left = new Set(of);
  return list.length === of.length && left.size === of.length && list.every((item) => left.delete(item));
}

/** Narrows away false, null and undefined, for lists built with conditional items. */
export function isPresent<T>(value: T | false | null | undefined): value is T {
  return value !== false && value !== null && value !== undefined;
}

/** The single item of `list`, or undefined when it holds none or several. */
export function onlyItem<T>(list: readonly T[]): T | undefined {
  return list.length === 1 ? list[0] : undefined;
}

/** The item at `index`, for an index valid by construction: a missing item is a bug, so it throws naming `what`. */
export function itemAt<T>(list: readonly T[], index: number, what: string): T {
  const item = list[index];
  if (item === undefined) throw new Error(`${what}: no item at ${index} of ${list.length}`);
  return item;
}

/** The longest run of `true` in `flags`. */
export function longestRun(flags: readonly boolean[]): number {
  let longest = 0;
  let current = 0;
  for (const flag of flags) {
    current = flag ? current + 1 : 0;
    longest = Math.max(longest, current);
  }
  return longest;
}
