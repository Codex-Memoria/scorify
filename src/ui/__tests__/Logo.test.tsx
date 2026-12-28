import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';
import { BRAND_TEXT_SCALE } from '@/theme/scale';
import { themeList, themes } from '@/theme/themes';
import { Logo } from '@/ui/Logo';

const THEME_IDS = themeList.map((th) => th.id);

beforeEach(() => {
  resetApp();
});

describe('Logo', () => {
  it.each(THEME_IDS)('reads as the app name alone on %s, in its display face', async (themeId) => {
    await renderInTheme(themeId, <Logo />);

    const logo = screen.getByRole('header', { name: 'Scorify' });
    const mark = required(hostChildren(logo)[0], 'the mark');

    expect(mark.props['aria-hidden']).toBe(true);
    expect(styleOf(screen.getByText('Scorify')).fontFamily).toBe(themes[themeId].fonts.display);
  });

  it('keeps its lettering at the drawn size, whatever the text size', async () => {
    await renderInTheme('classic', <Logo />);

    expect(screen.getByText('Scorify').props.maxFontSizeMultiplier).toBe(BRAND_TEXT_SCALE);
  });

  it('draws the first place as the tallest step, between the second and the third', async () => {
    await renderInTheme('classic', <Logo />);

    const mark = required(hostChildren(screen.getByRole('header', { name: 'Scorify' }))[0], 'the mark');
    const [second, first, third] = hostChildren(mark).map((step) => Number(styleOf(step).height));

    expect(first).toBeGreaterThan(Number(second));
    expect(second).toBeGreaterThan(Number(third));
  });
});
