import { describe, expect, it } from '@jest/globals';
import { firstOf, required } from '@/test/required';

describe('test helpers', () => {
  it('gives back a value that is there, 0 included', () => {
    expect(required(0, 'score')).toBe(0);
  });

  it('names the value that is missing', () => {
    expect(() => required(undefined, 'score')).toThrow('score is missing');
  });

  it('takes the first items of a list as a tuple', () => {
    const [a, b] = firstOf(['ana', 'ben', 'cleo'], 2, 'seats');

    expect([a, b]).toEqual(['ana', 'ben']);
  });

  it('names the shortfall of a list that is too short', () => {
    expect(() => firstOf(['ana'], 2, 'seats')).toThrow('seats: 2 expected, 1 found');
  });
});
