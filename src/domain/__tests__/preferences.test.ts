import { describe, expect, it } from '@jest/globals';
import {
  HAPTICS,
  KEEP_SCREEN_ON,
  PREFERENCE_KEYS,
  preferenceValue,
  ROUND_HIGHLIGHTS,
  SCORING_HELP,
  SEND_ERRORS,
  SEND_USAGE,
} from '@/domain/preferences';

describe('preferenceValue', () => {
  it('gives the value a preference takes, as it was stored', () => {
    expect(preferenceValue(ROUND_HIGHLIGHTS, 'off')).toBe('off');
    expect(preferenceValue(SCORING_HELP, 'open')).toBe('open');
  });

  it('gives each preference its own fallback until a value is stored', () => {
    expect([ROUND_HIGHLIGHTS, KEEP_SCREEN_ON, HAPTICS].map((preference) => preferenceValue(preference, undefined))).toEqual(['on', 'on', 'on']);
    expect(preferenceValue(SCORING_HELP, undefined)).toBe('closed');
  });

  it('sends nothing until the user agrees', () => {
    expect([SEND_ERRORS, SEND_USAGE].map((preference) => preferenceValue(preference, undefined))).toEqual(['off', 'off']);
  });

  it('gives the fallback for a value the preference does not take', () => {
    expect(preferenceValue(HAPTICS, 'sometimes')).toBe('on');
  });
});

describe('PREFERENCE_KEYS', () => {
  it('lists the key of every preference once', () => {
    expect([...PREFERENCE_KEYS].sort()).toEqual([
      'consentQuestion',
      'haptics',
      'keepScreenOn',
      'reviewRequest',
      'roundHighlights',
      'scoringHelp',
      'sendErrors',
      'sendUsage',
      'tourOffered',
    ]);
  });
});
