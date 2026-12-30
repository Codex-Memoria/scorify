import { describe, expect, it } from '@jest/globals';
import { isMoment, isNumber, isObject } from '@/lib/guards';

describe('isNumber', () => {
  it.each([
    ['NaN', NaN],
    ['Infinity', Infinity],
    ['-Infinity', -Infinity],
    ['a number JSON overflows to Infinity', JSON.parse('1e999')],
    ['a numeric text', '1'],
    ['null', null],
  ])('refuses %s', (_name, value) => {
    expect(isNumber(value)).toBe(false);
  });
});

describe('isMoment', () => {
  it.each([
    ['one past the latest a Date holds', 8.64e15 + 1],
    ['one before the earliest a Date holds', -8.64e15 - 1],
    ['1e20', 1e20],
    ['NaN', NaN],
    ['a numeric text', '1'],
    ['null', null],
  ])('refuses %s', (_name, value) => {
    expect(isMoment(value)).toBe(false);
  });
});

describe('isObject', () => {
  it.each([
    ['null', null],
    ['an array', []],
  ])('refuses %s', (_name, value) => {
    expect(isObject(value)).toBe(false);
  });
});
