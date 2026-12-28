import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import HowItWorksScreen from '@/features/settings/screens/HowItWorksScreen';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, router } from '@/test/router';
import { resetApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('the page on how the app works', () => {
  it('titles the page and each section as headings, for the screen reader to jump between them', async () => {
    await renderApp(<HowItWorksScreen />);

    expect(screen.getByRole('header', { name: fr.howItWorks.title })).toBeOnTheScreen();
    for (const section of fr.howItWorks.sections) expect(screen.getByRole('header', { name: section.title })).toBeOnTheScreen();
  });

  it('goes back to the screen it was opened from', async () => {
    await renderApp(<HowItWorksScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.back }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
