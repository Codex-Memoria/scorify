import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import { ScreenWithDialogs } from '@/components/ScreenWithDialogs';
import { I18nProvider } from '@/i18n';
import { createLocaleStore, storedLocaleSetting } from '@/i18n/localeStore';
import { resetRouter, setFocused } from '@/test/router';
import { storedThemePreference } from '@/theme/themePreference';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { createMemoryStorage } from '@/test/fakes';
import { Button } from '@/ui/buttons/Button';
import { DialogProvider } from '@/ui/feedback/DialogProvider';
import { useDialogs } from '@/ui/feedback/useDialogs';

const localeStore = createLocaleStore({
  systemLanguages: () => ['fr'],
  onForeground: () => () => undefined,
  ...storedLocaleSetting(createMemoryStorage()),
});

function AskingScreen(): React.JSX.Element {
  const dialogs = useDialogs();

  return <Button label="Demander" onPress={() => dialogs.alert('Une question', 'Un message')} />;
}

beforeEach(resetRouter);
afterEach(resetRouter);

describe('ScreenWithDialogs', () => {
  it('shows a question while its screen is on top, and leaves it to another screen otherwise', async () => {
    await render(
      <I18nProvider store={localeStore}>
        <ThemeProvider preference={storedThemePreference(createMemoryStorage())} locale="fr">
          <DialogProvider>
            <ScreenWithDialogs>
              <AskingScreen />
            </ScreenWithDialogs>
          </DialogProvider>
        </ThemeProvider>
      </I18nProvider>
    );
    await act(async () => setFocused(false));

    await userEvent.press(screen.getByRole('button', { name: 'Demander' }));
    expect(screen.queryByText('Une question')).not.toBeOnTheScreen();

    await act(async () => setFocused(true));
    expect(screen.getByText('Une question')).toBeOnTheScreen();
  });
});
