import { describe, expect, it } from '@jest/globals';
import { matchesQuery } from '@/lib/text';

describe('matchesQuery', () => {
  it('finds a name whatever its case and accents', () => {
    expect(matchesQuery('Léa', 'lea')).toBe(true);
    expect(matchesQuery('Time’s Up!', 'TIMES')).toBe(true);
    expect(matchesQuery('Léa', 'ana')).toBe(false);
  });
});
