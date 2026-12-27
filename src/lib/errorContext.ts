/** Runs `task`, a failure naming what it was doing: release stack traces are minified, the message is what says where. */
export async function withContext<T>(what: string, task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (e) {
    throw new Error(`${what} failed`, { cause: e });
  }
}
