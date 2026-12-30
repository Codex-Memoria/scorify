import { describe, expect, it } from '@jest/globals';
import { neighbours } from '@/domain/rulesets/darts/board';

describe('neighbours', () => {
  it('refuses a number the board does not have', () => {
    expect(() => neighbours(25)).toThrow('25 is not a number of the board');
  });
});
