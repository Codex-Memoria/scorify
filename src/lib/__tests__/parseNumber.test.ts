import { describe, expect, it } from '@jest/globals';
import { parseHalfPoints } from '@/lib/parseNumber';

describe('parseHalfPoints', () => {
  it.each(['', '40,3', '40,55', '-4', ',5'])('gives null for %j, which is no number of half points', (text) => {
    expect(parseHalfPoints(text)).toBeNull();
  });
});
