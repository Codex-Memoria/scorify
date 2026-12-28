import { describe, expect, it } from '@jest/globals';
import { parseHalfPoints, parseScore } from '@/lib/parseNumber';

describe('parseScore', () => {
  it.each([
    ['2400', 2400],
    ['-100', -100],
    ['−100', -100],
    ['+10000', 10000],
    [' 12 400 ', 12400],
    ['2\u00A0400', 2400],
    ['2.400', 2400],
    ['1,234,567', 1234567],
  ])('reads %j as %i', (text, score) => {
    expect(parseScore(text)).toBe(score);
  });

  it.each(['', '-', 'abc', '2,5', '2.40', '1 2', '12,', ',5', '--5', '1e3'])('gives null for %j, which is no whole number', (text) => {
    expect(parseScore(text)).toBeNull();
  });
});

describe('parseHalfPoints', () => {
  it.each([
    ['40', 40],
    ['40,5', 40.5],
    ['40.5', 40.5],
    [' 40,0 ', 40],
  ])('reads %j as %d', (text, points) => {
    expect(parseHalfPoints(text)).toBe(points);
  });

  it.each(['', '40,3', '40,55', '-4', ',5'])('gives null for %j, which is no number of half points', (text) => {
    expect(parseHalfPoints(text)).toBeNull();
  });
});
