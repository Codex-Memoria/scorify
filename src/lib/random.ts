/** A repeatable random source: the same seed always draws the same sequence in [0, 1). */
export function seededRandom(seed: string): () => number {
  // FNV-1a hash of the seed, then mulberry32.
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * One item drawn with a chance proportional to its weight; `random` returns a number in [0, 1).
 * @throws when no item weighs more than 0.
 */
export function weightedPick<T>(items: readonly T[], weight: (item: T) => number, random: () => number): T {
  const candidates = items.filter((item) => weight(item) > 0);
  let roll = random() * candidates.reduce((sum, item) => sum + weight(item), 0);
  for (const [index, item] of candidates.entries()) {
    roll -= weight(item);
    // Rounding can leave the roll at 0 or above after every item: the last one takes it.
    if (roll < 0 || index === candidates.length - 1) return item;
  }
  throw new Error('Cannot pick: no item has a weight above 0');
}
