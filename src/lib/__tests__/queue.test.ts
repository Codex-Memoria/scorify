import { describe, expect, it } from '@jest/globals';
import { createQueue } from '@/lib/queue';

/** A promise settled by hand, so a test decides when a task ends. */
function deferred(): { promise: Promise<void>; resolve: () => void; reject: (e: Error) => void } {
  let resolve = (): void => {};
  let reject = (_e: Error): void => {};
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('createQueue', () => {
  it('starts a task once the one before has settled', async () => {
    const enqueue = createQueue();
    const first = deferred();
    const order: string[] = [];

    const a = enqueue(async () => {
      await first.promise;
      order.push('a');
    });
    const b = enqueue(async () => {
      order.push('b');
    });
    first.resolve();
    await Promise.all([a, b]);

    expect(order).toEqual(['a', 'b']);
  });

  it('gives a failure to its caller and still runs the next task', async () => {
    const enqueue = createQueue();
    const first = deferred();

    const a = enqueue(() => first.promise);
    const b = enqueue(async () => 'done');
    first.reject(new Error('disk full'));

    await expect(a).rejects.toThrow('disk full');
    await expect(b).resolves.toBe('done');
  });
});
