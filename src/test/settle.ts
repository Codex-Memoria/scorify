/** Lets rejected promises reach their handlers. */
export const settle = (): Promise<void> => new Promise<void>((resolve) => setImmediate(resolve));
