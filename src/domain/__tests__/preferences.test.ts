import { describe, expect, it } from '@jest/globals';
import { preferenceValue, SEND_ERRORS, SEND_USAGE } from '@/domain/preferences';

describe('preferenceValue', () => {
  it('sends nothing until the user agrees', () => {
    expect([SEND_ERRORS, SEND_USAGE].map((preference) => preferenceValue(preference, undefined))).toEqual(['off', 'off']);
  });
});
