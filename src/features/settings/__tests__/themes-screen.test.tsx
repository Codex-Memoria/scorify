import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import ThemesScreen from '@/features/settings/screens/ThemesScreen';
import fr from '@/i18n/fr';
import { themeList, themes } from '@/theme/themes';
import type { ThemeId } from '@/theme/theme.types';
import { THEME_PREVIEW_SIZE_PT } from '@/features/settings/components/ThemePreview';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

/** The card of a theme, found by its name as a radio option. */
function cardOf(id: ThemeId): TestInstance {
  return screen.getByRole('radio', { name: new RegExp(`^${fr.themes.names[id]},`) });
}

/** What the card draws in the miniature's place: the first thing in it. */
function miniatureOf(id: ThemeId): TestInstance {
  return required(hostChildren(cardOf(id))[0], `the miniature of ${id}`);
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('themes', () => {
  it('switches the app to the theme picked, and keeps it for the next launch', async () => {
    await renderApp(<ThemesScreen />);

    await userEvent.press(screen.getByRole('radio', { name: /^Tapis/ }));

    expect(screen.getByRole('radio', { name: /^Tapis/, checked: true })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: /^Classique/, checked: false })).toBeOnTheScreen();
    expect(testApp().storage.get('theme')).toBe('cards');
    expect(router.back).not.toHaveBeenCalled();
  });

  it('goes back to the screen it was opened from', async () => {
    await renderApp(<ThemesScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.back }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('draws the app’s mark in the colours of each theme, whichever is current, hidden from screen readers', async () => {
    await renderInTheme('classic', <ThemesScreen />);

    for (const { id, colors } of themeList) {
      const mark = required(hostChildren(miniatureOf(id))[0], `the mark of ${id}`);
      const [second, first] = hostChildren(mark).map((step) => styleOf(step).backgroundColor);

      expect([id, mark.props['aria-hidden'], first, second]).toEqual([id, true, colors.onBg, colors.stage.highlight]);
    }
  });

  it('fits the mark inside the miniature', async () => {
    await renderApp(<ThemesScreen />);

    const mark = required(hostChildren(miniatureOf('classic'))[0], 'the mark');
    const width = hostChildren(mark).reduce((sum, step) => sum + Number(styleOf(step).width), 2 * Number(styleOf(mark).gap));

    expect(width).toBeLessThan(THEME_PREVIEW_SIZE_PT);
    expect(Number(styleOf(mark).height)).toBeLessThan(THEME_PREVIEW_SIZE_PT);
  });

  it('keeps the 96 pt miniature of every theme and names the theme without the app name', async () => {
    await renderApp(<ThemesScreen />);

    for (const { id, colors } of themeList) {
      expect([id, styleOf(miniatureOf(id))]).toEqual([id, expect.objectContaining({ width: 96, height: 96, backgroundColor: colors.bg })]);
      expect(cardOf(id).props.accessibilityLabel).not.toMatch(/Scorify/);
    }
  });

  it('names each theme in the fonts it draws in the language, so no name mixes two faces', async () => {
    resetApp({ phoneLanguages: ['pl'] });
    await renderApp(<ThemesScreen />);

    // The galaxy display face has no « ł »: in Polish the galaxy theme draws its titles in Exo 2.
    expect(themes.galaxy.fonts.display).toBe('ScorifySpace_900Black');
    expect(screen.getByText('Odległa galaktyka')).toHaveStyle({ fontFamily: 'Exo2_800ExtraBold' });
  });
});

describe('themes by text size', () => {
  /** The frame of the « more themes » placeholder and the column of its text. */
  function placeholder(): { frame: TestInstance; text: TestInstance } {
    const text = required(screen.getByText(fr.themes.more).parent, 'the text of the placeholder');
    return { frame: required(text.parent, 'the placeholder'), text };
  }

  it.each([1, 1.1])('sets each miniature beside its text, which takes the width left to wrap in, at ×%s', async (fontScale) => {
    atTextSize(fontScale);
    await renderApp(<ThemesScreen />);

    const { frame, text } = placeholder();

    expect(styleOf(frame)).toMatchObject({ flexDirection: 'row' });
    expect(styleOf(text)).toMatchObject({ flex: 1 });
    expect(styleOf(cardOf('contrast'))).toMatchObject({ flexDirection: 'row' });
    expect(styleOf(required(hostChildren(cardOf('contrast'))[1], 'the text of contrast'))).toMatchObject({ flex: 1 });
  });

  it.each([1.5, 2])('sets each miniature above its text, which has the card’s whole width, at ×%s', async (fontScale) => {
    atTextSize(fontScale);
    await renderApp(<ThemesScreen />);

    const { frame, text } = placeholder();

    expect(styleOf(frame)).toMatchObject({ flexDirection: 'column', alignItems: 'stretch' });
    expect(styleOf(text).flex).toBeUndefined();
    expect(styleOf(cardOf('contrast'))).toMatchObject({ flexDirection: 'column', alignItems: 'stretch' });
    expect(styleOf(required(hostChildren(cardOf('contrast'))[1], 'the text of contrast')).flex).toBeUndefined();
  });

  it('keeps the chosen theme’s check clear of the text when stacked, over the end of the miniature’s row', async () => {
    atLargestText();
    await renderApp(<ThemesScreen />);

    const badge = required(hostChildren(cardOf('classic')).at(-1), 'the check');

    expect(styleOf(badge)).toMatchObject({ position: 'absolute' });
  });
});
