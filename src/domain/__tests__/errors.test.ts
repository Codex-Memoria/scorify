import { describe, expect, it } from '@jest/globals';
import { NewerDatabaseError } from '@/domain/errors';

describe('NewerDatabaseError', () => {
  it('carries the version found and the last step known, and names them in its message', () => {
    const error = new NewerDatabaseError(5, 4);

    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({
      name: 'NewerDatabaseError',
      foundVersion: 5,
      knownVersion: 4,
      message: 'Database version 5 is above the last known step 4',
    });
  });
});
