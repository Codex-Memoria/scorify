import { describe, expect, it } from '@jest/globals';
import { scoreInk } from '@/features/play/utils/scoreInk';
import { classic } from '@/theme/themes';

describe('scoreInk', () => {
  it('writes a negative score in the danger ink', () => {
    expect(scoreInk(classic, -1)).toBe(classic.colors.danger);
  });

  it('writes zero and a positive score in the plain ink', () => {
    expect([scoreInk(classic, 0), scoreInk(classic, 12)]).toEqual([classic.colors.text, classic.colors.text]);
  });
});
