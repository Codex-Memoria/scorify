import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import { atLargestText } from '@/test/atLargestText';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';
import { BRAND_TEXT_SCALE } from '@/theme/scale';
import { themeList, themes } from '@/theme/themes';
import { Logo } from '@/ui/brand/Logo';
import { SCORIFY_SYMBOL_ASPECT } from '@/ui/brand/symbolGeometry';

const THEME_IDS = themeList.map((th) => th.id);
const INK = '#123456';
const LOGO = <Logo sizePt={30} color={INK} />;

/** The two parts of the logo: the emblem's box, then the name. */
const partOf = (index: 0 | 1): TestInstance => required(hostChildren(screen.getByRole('header', { name: 'Scorify' }))[index], `part ${index}`);
const emblem = (): TestInstance => required(hostChildren(partOf(0))[0], 'the emblem');
const name = (): TestInstance => partOf(1);
/** The « i » drawn in the middle of the name. */
const letterI = (): TestInstance => required(hostChildren(name())[0], 'the i');

beforeEach(() => {
  resetApp();
});

describe('Logo', () => {
  it.each(THEME_IDS)('reads as the app’s name alone on %s, in its display face and the ink it is given', async (themeId) => {
    await renderInTheme(themeId, LOGO);

    expect(screen.getAllByLabelText(/Scorify/)).toHaveLength(1);
    expect(emblem().props['aria-hidden']).toBe(true);
    expect(styleOf(name())).toMatchObject({ fontFamily: themes[themeId].fonts.display, color: INK });
  });

  it('draws the theme’s picture before the plain name', async () => {
    await renderInTheme('cards', LOGO);

    expect(required(hostChildren(emblem())[0], 'the picture').props.source).toEqual([
      { testUri: expect.stringMatching(/\/themes\/cards\/logo\.webp$/) },
    ]);
    expect(name().children).toEqual(['Scorify']);
  });

  it('draws the symbol as tall as the lettering plus a fifth, in its own proportions', async () => {
    await renderInTheme('classic', LOGO);

    expect(emblem().props.height).toBe(36);
    expect(emblem().props.width).toBeCloseTo(36 * SCORIFY_SYMBOL_ASPECT);
  });

  it.each([
    ['classic', '#E8A44D', '#53C2C3'],
    ['contrast', themes.contrast.colors.primary, themes.contrast.colors.primary],
  ] as const)('draws the « i » in the symbol’s colours on %s, hidden from screen readers', async (themeId, dotColor, stemColor) => {
    await renderInTheme(themeId, LOGO);

    expect(name().children.filter((child) => typeof child === 'string')).toEqual(['Scor', 'fy']);
    expect(letterI().props['aria-hidden']).toBe(true);
    expect(hostChildren(letterI()).map((part) => styleOf(part).backgroundColor)).toEqual([dotColor, stemColor]);
  });

  it('keeps the name and its « i » at the drawn size, whatever the text size', async () => {
    atLargestText();

    await renderInTheme('classic', LOGO);

    expect(styleOf(name()).fontSize).toBe(30);
    expect(name().props.maxFontSizeMultiplier).toBe(BRAND_TEXT_SCALE);
    expect(styleOf(letterI()).width).toBeCloseTo(5.1);
  });
});
