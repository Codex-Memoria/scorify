/** `run` preceded by `first`, which takes no argument: a screen action that first takes down the banners of the previous one. */
export function runAfter<A extends unknown[]>(first: () => void, run: (...args: A) => void): (...args: A) => void {
  return (...args) => {
    first();
    run(...args);
  };
}
