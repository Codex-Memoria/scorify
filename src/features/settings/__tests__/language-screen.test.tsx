import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import LanguageScreen from '@/features/settings/screens/LanguageScreen';
import de from '@/i18n/de';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, router } from '@/test/router';
import { resetApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('language', () => {
  it('switches the app to the language picked, and stays on the page', async () => {
    await renderApp(<LanguageScreen />);

    await userEvent.press(screen.getByRole('radio', { name: 'Deutsch' }));

    expect(screen.getByRole('radio', { name: 'Deutsch', checked: true })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: de.settings.language })).toBeOnTheScreen();
    expect(router.back).not.toHaveBeenCalled();
  });

  it('goes back to the screen it was opened from', async () => {
    await renderApp(<LanguageScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.back }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
