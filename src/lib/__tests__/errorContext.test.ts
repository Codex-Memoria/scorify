import { describe, expect, it } from '@jest/globals';
import { withContext } from '@/lib/errorContext';

describe('withContext', () => {
  it('gives back what the task returns', async () => {
    await expect(withContext('Reading', async () => 42)).resolves.toBe(42);
  });

  it('names what failed, with the error as its cause', async () => {
    const native = new Error('EIO');

    await expect(withContext('Reading the file', () => Promise.reject(native))).rejects.toMatchObject({
      message: 'Reading the file failed',
      cause: native,
    });
  });
});
