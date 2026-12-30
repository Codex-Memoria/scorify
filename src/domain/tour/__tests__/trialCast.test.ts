import { describe, expect, it } from '@jest/globals';
import { trialCast } from '@/domain/tour/trialCast';

describe('trialCast', () => {
  it('replaces each taken name by a different one, none of those the trial game wants', () => {
    expect(trialCast(['alice', 'BOB'])).toEqual({ first: 'Carol', second: 'Dave', guest: 'Eve' });
  });

  it('fails once the series has no name left', () => {
    const everyone = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank', 'Grace', 'Heidi', 'Ivan', 'Judy', 'Mallory', 'Niaj', 'Olivia'];

    expect(() => trialCast([...everyone, 'Peggy', 'Rupert', 'Sybil', 'Trent', 'Victor', 'Walter'])).toThrow('no free name left');
  });
});
