import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import LicencesScreen from '@/features/settings/screens/LicencesScreen';
import licences from '@/assets/licences.json';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('LicencesScreen', () => {
  it('says under which licence the app itself is, and where its code is', async () => {
    await renderApp(<LicencesScreen />);

    expect(screen.getByText(/GNU AGPL.*github\.com\/Codex-Memoria\/scorify/)).toBeOnTheScreen();
  });

  it('titles each licence with the components it covers, over its text', async () => {
    const first = required(licences[0], 'a licence');
    await renderApp(<LicencesScreen />);

    expect(screen.getByRole('header', { name: first.names.join(', ') })).toBeOnTheScreen();
    expect(screen.getByText(first.text)).toBeOnTheScreen();
  });

  it('goes back to the settings', async () => {
    await renderApp(<LicencesScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.back }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
