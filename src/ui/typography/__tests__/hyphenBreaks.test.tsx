import React from 'react';
import { Platform } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { Body } from '@/ui/typography/Body';
import { ZERO_WIDTH_SPACE, androidHyphenBreaks, breakAfterHyphens } from '@/ui/typography/hyphenBreaks';
import { Title } from '@/ui/typography/Title';

const NAME = 'Maximilien-Alexandre';
const NAME_BREAKABLE = `Maximilien-${ZERO_WIDTH_SPACE}Alexandre`;

afterEach(() => {
  jest.restoreAllMocks();
});

describe('breakAfterHyphens', () => {
  it('adds a break opportunity after a hyphen between two letters', () => {
    expect(breakAfterHyphens(NAME)).toBe(NAME_BREAKABLE);
  });

  it('adds one after every such hyphen', () => {
    expect(breakAfterHyphens('Jean-Pierre-Éric')).toBe(`Jean-${ZERO_WIDTH_SPACE}Pierre-${ZERO_WIDTH_SPACE}Éric`);
  });

  it('breaks after hyphens between letters of any script', () => {
    expect(breakAfterHyphens('Наталья-Анна')).toBe(`Наталья-${ZERO_WIDTH_SPACE}Анна`);
  });

  it.each(['-5', '3-2', 'A-1', '5-A', 'Anne -Marie', 'Anne- Marie', 'Marie-', '-Marie', 'Anne--Marie', 'Anne', ''])(
    'leaves « %s » as it is',
    (text) => {
      expect(breakAfterHyphens(text)).toBe(text);
    }
  );

  it('is stable when applied twice', () => {
    expect(breakAfterHyphens(breakAfterHyphens(NAME))).toBe(NAME_BREAKABLE);
  });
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

  it('changes nothing when there is no hyphen to break after', () => {
    jest.replaceProperty(Platform, 'OS', 'android');

    expect(androidHyphenBreaks({ children: 'Anne' })).toEqual({});
  });

  it('changes nothing for children that are not one string', () => {
    jest.replaceProperty(Platform, 'OS', 'android');

    expect(androidHyphenBreaks({ children: [NAME, ' !'] })).toEqual({});
    expect(androidHyphenBreaks({ children: 12 })).toEqual({});
    expect(androidHyphenBreaks({})).toEqual({});
  });

  it.each(['ios', 'web'] as const)('changes nothing on %s, whose line breaker already breaks after hyphens', (os) => {
    jest.replaceProperty(Platform, 'OS', os);

    expect(androidHyphenBreaks({ children: NAME })).toEqual({});
  });
});

describe.each([
  ['Body', Body],
  ['Title', Title],
])('%s', (_name, Component) => {
  it('lets a hyphenated name wrap after its hyphen on Android, and is read as the name', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await renderApp(<Component>{NAME}</Component>);

    const text = screen.getByLabelText(NAME);
    expect(text.props.children).toBe(NAME_BREAKABLE);
  });

  it('writes the name as it is on iOS', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await renderApp(<Component>{NAME}</Component>);

    expect(screen.getByText(NAME).props.children).toBe(NAME);
  });
});
