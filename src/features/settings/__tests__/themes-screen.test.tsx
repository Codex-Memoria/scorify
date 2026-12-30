import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import ThemesScreen from '@/features/settings/screens/ThemesScreen';
import fr from '@/i18n/fr';
import { themeList } from '@/theme/themes';
import type { ThemeId } from '@/theme/theme.types';
import { atLargestText } from '@/test/atLargestText';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

/** The card of a theme, a radio option announced by its name alone. */
function cardOf(id: ThemeId): TestInstance {
  return screen.getByRole('radio', { name: fr.themes.names[id] });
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

  it('keeps the 96 pt miniature of every theme and names the theme without the app name', async () => {
    await renderApp(<ThemesScreen />);

    for (const { id, colors } of themeList) {
      expect([id, styleOf(miniatureOf(id))]).toEqual([id, expect.objectContaining({ width: 96, height: 96, backgroundColor: colors.bg })]);
      expect(cardOf(id).props.accessibilityLabel).not.toMatch(/Scorify/);
    }
  });
});

describe('themes by text size', () => {
  it('keeps the chosen theme’s check clear of the text when stacked, over the end of the miniature’s row', async () => {
    atLargestText();
    await renderApp(<ThemesScreen />);

    const badge = required(hostChildren(cardOf('classic')).at(-1), 'the check');

    expect(styleOf(badge)).toMatchObject({ position: 'absolute' });
  });
});
