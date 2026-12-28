/** Wraps an async function so its calls wait for `release`: a test can tap again while the first one runs. */
export function held<A extends unknown[], R>(
  action: (...args: A) => Promise<R>
): { readonly action: (...args: A) => Promise<R>; readonly release: () => void } {
  let release = (): void => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  return {
    action: async (...args) => {
      await gate;

      return action(...args);
    },
    release,
  };
}
