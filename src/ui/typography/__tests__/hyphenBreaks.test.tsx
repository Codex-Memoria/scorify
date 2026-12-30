import { Platform } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { ZERO_WIDTH_SPACE, androidHyphenBreaks } from '@/ui/typography/hyphenBreaks';

const NAME = 'Maximilien-Alexandre';
const NAME_BREAKABLE = `Maximilien-${ZERO_WIDTH_SPACE}Alexandre`;

afterEach(() => {
  jest.restoreAllMocks();
});

describe('androidHyphenBreaks', () => {
  it('breaks a text child after its hyphens and keeps the original as the spoken label on Android', () => {
    jest.replaceProperty(Platform, 'OS', 'android');

    expect(androidHyphenBreaks({ children: NAME })).toEqual({ children: NAME_BREAKABLE, accessibilityLabel: NAME });
  });

  it('keeps the label the caller gave', () => {
    jest.replaceProperty(Platform, 'OS', 'android');

    expect(androidHyphenBreaks({ children: NAME, accessibilityLabel: 'Joueur' })).toEqual({ children: NAME_BREAKABLE });
    expect(androidHyphenBreaks({ children: NAME, 'aria-label': 'Joueur' })).toEqual({ children: NAME_BREAKABLE });
  });

  it('changes nothing on iOS, whose line breaker already breaks after hyphens', () => {
    jest.replaceProperty(Platform, 'OS', 'ios');

    expect(androidHyphenBreaks({ children: NAME })).toEqual({});
  });
});
