/** Deterministic pseudo-random sequence so decorations don't jump between renders. */
export function rng(seed: number): () => number {
  let s = seed || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
