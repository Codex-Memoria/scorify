import { describe, expect, it } from '@jest/globals';
import type { NumberKey } from '@/ui/keyboard/numberKeys';
import { replacedAfterKey, textAfterKey } from '@/ui/keyboard/numberKeys';

describe('textAfterKey', () => {
  it.each<[string, string, NumberKey, string]>([
    ['adds a digit at the end', '12', '3', '123'],
    ['writes over a lone zero', '0', '5', '5'],
    ['writes over a zero given a sign', '-0', '5', '-5'],
    ['keeps the zero before a decimal sign', '0', ',', '0,'],
    ['takes one decimal sign only', '40,5', ',', '40,5'],
    ['turns a number negative', '12', 'sign', '-12'],
    ['turns a negative number back, whichever minus it is written with', '−12', 'sign', '12'],
    ['starts a negative number from a zero', '0', 'sign', '-'],
    ['erases the last sign', '-1', 'erase', '-'],
    ['erases nothing from an empty field', '', 'erase', ''],
  ])('%s', (_name, text, key, expected) => {
    expect(textAfterKey(text, key, 'nothing')).toBe(expected);
  });

  it('begins another number in a field just reached, and corrects the one it holds with the other keys', () => {
    expect(textAfterKey('125', '3', 'number')).toBe('3');
    expect(textAfterKey('125', 'erase', 'number')).toBe('12');
    expect(textAfterKey('125', 'sign', 'number')).toBe('-125');
  });

  it('keeps the sign just given to the number that a digit begins again', () => {
    expect(replacedAfterKey('sign', 'number')).toBe('digits');
    expect(textAfterKey('-125', '4', 'digits')).toBe('-4');
  });
});
