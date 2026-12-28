import { Platform } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { numberKeyboard } from '@/ui/forms/numberKeyboard';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('numberKeyboard', () => {
  it.each(['ios', 'android'] as const)('offers digits only when negatives are not allowed, on %s', (os) => {
    jest.replaceProperty(Platform, 'OS', os);

    expect(numberKeyboard(false)).toBe('number-pad');
  });

  it.each([
    ['ios', 'numbers-and-punctuation'],
    ['android', 'numeric'],
  ] as const)('offers a minus sign when negatives are allowed, on %s', (os, keyboard) => {
    jest.replaceProperty(Platform, 'OS', os);

    expect(numberKeyboard(true)).toBe(keyboard);
  });
});
