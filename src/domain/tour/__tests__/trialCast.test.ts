import { describe, expect, it } from '@jest/globals';
import { trialCast } from '@/domain/tour/trialCast';

describe('trialCast', () => {
  it('seats Alice and Bob as players and Eve as the guest when nobody has their names', () => {
    expect(trialCast(['Ana', 'Ben'])).toEqual({ first: 'Alice', second: 'Bob', guest: 'Eve' });
  });

  it('gives the next name of the series to one a real player has, whatever its case or spaces', () => {
    expect(trialCast([' ALICE '])).toEqual({ first: 'Carol', second: 'Bob', guest: 'Eve' });
  });

  it('replaces each taken name by a different one, none of those the trial game wants', () => {
    expect(trialCast(['alice', 'BOB'])).toEqual({ first: 'Carol', second: 'Dave', guest: 'Eve' });
  });

  it('keeps the guest from taking the name of a registered player', () => {
    expect(trialCast(['Eve'])).toEqual({ first: 'Alice', second: 'Bob', guest: 'Carol' });
  });

  it('skips the names of the series that real players have too', () => {
    expect(trialCast(['Alice', 'Carol'])).toEqual({ first: 'Dave', second: 'Bob', guest: 'Eve' });
  });

  it('fails once the series has no name left', () => {
    const everyone = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank', 'Grace', 'Heidi', 'Ivan', 'Judy', 'Mallory', 'Niaj', 'Olivia'];

    expect(() => trialCast([...everyone, 'Peggy', 'Rupert', 'Sybil', 'Trent', 'Victor', 'Walter'])).toThrow('no free name left');
  });
});
