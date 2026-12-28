import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import EndScreen from '@/features/play/screens/EndScreen';
import GameRulesScreen from '@/features/play/screens/GameRulesScreen';
import PlayerOrderScreen from '@/features/play/screens/PlayerOrderScreen';
import WhoStartsScreen from '@/features/play/screens/WhoStartsScreen';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
  setParams({ id: 'gone' });
});

describe('the end of a game deleted since', () => {
  it('says so', async () => {
    await renderApp(<EndScreen />);

    expect(screen.getByText(fr.game.missing)).toBeOnTheScreen();
  });
});

describe('a sheet of a game deleted since', () => {
  it.each([
    { sheet: 'the rules', title: fr.gameRules.title, Screen: GameRulesScreen },
    { sheet: 'the playing order', title: fr.order.title, Screen: PlayerOrderScreen },
    { sheet: 'who starts', title: fr.whoStarts.title, Screen: WhoStartsScreen },
  ])('says so under the title of $sheet, and still closes', async ({ title, Screen }) => {
    await renderApp(<Screen />);
    expect(screen.getByRole('header', { name: title })).toBeOnTheScreen();
    expect(screen.getByText(fr.game.missing)).toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
