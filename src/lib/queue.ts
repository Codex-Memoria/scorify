/**
 * Runs async tasks one at a time, each once the one before has settled, so it reads what that one
 * wrote. A failure reaches the caller of its task only; the next task still runs.
 */
export function createQueue(): <T>(task: () => Promise<T>) => Promise<T> {
  let last: Promise<unknown> = Promise.resolve();
  return (task) => {
    const run = last.then(task);
    // The queue only waits for the task to settle: its caller has `run`, failure included.
    last = run.catch(() => undefined);
    return run;
  };
}
