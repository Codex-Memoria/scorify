import { describe, expect, it } from '@jest/globals';
import { fold, matchesQuery } from '@/lib/text';

describe('fold', () => {
  it('drops accents, apostrophes and punctuation, and lowers the case', () => {
    expect(fold('Crème BRÛLÉE')).toBe('creme brulee');
    expect(fold('Mölkky, Ñandú & Łódź')).toBe('molkky nandu lodz');
    expect(fold('Time’s Up!')).toBe('times up');
  });
});

describe('matchesQuery', () => {
  it('finds a name whatever its case and accents', () => {
    expect(matchesQuery('Léa', 'lea')).toBe(true);
    expect(matchesQuery('Time’s Up!', 'TIMES')).toBe(true);
    expect(matchesQuery('Léa', 'ana')).toBe(false);
  });

  it('matches everything with an empty query', () => {
    expect(matchesQuery('Léa', '  ')).toBe(true);
  });
});
