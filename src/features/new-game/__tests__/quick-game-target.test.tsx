import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import NewGameScreen from '@/features/new-game/screens/NewGameScreen';
import fr from '@/i18n/fr';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

beforeEach(async () => {
  resetApp();
  resetRouter();
  for (const name of ['Ana', 'Ben']) await testApp().services.players.save({ name, avatar: 'superhero' });
  setParams({});
});

describe('a new quick game', () => {
  it('is played to a target typed in the box, between the steps of the stepper', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.toRules }));
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.targetUp }));

    await fireEvent.changeText(screen.getByLabelText(fr.newGame.targetA11y), '77');
    await userEvent.press(screen.getByRole('button', { name: /Lancer la partie/ }));

    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
    expect(testApp().store.getState().games[0]?.rulesSnapshot.targetScore).toBe(77);
  });
});
