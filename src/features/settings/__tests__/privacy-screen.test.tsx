import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { expo } from '../../../../app.json';
import PrivacyScreen from '@/features/settings/screens/PrivacyScreen';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, router } from '@/test/router';
import { resetApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('privacy screen', () => {
  it('titles the page and each section as headings, for the screen reader to jump between them', async () => {
    await renderApp(<PrivacyScreen />);

    expect(screen.getByRole('header', { name: fr.privacy.title })).toBeOnTheScreen();
    for (const section of fr.privacy.sections) expect(screen.getByRole('header', { name: section.title })).toBeOnTheScreen();
  });

  it('goes back to the screen it was opened from', async () => {
    await renderApp(<PrivacyScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.back }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});

describe('what the policy promises', () => {
  it('keeps the games out of the backups Android makes on its own', () => {
    expect(expo.android.allowBackup).toBe(false);
  });
});
