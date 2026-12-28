import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import NewGameScreen from '@/features/new-game/screens/NewGameScreen';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

const DARTS = { ...QUICK_RULES, id: toTemplateId('darts'), name: 'Fléchettes', calculator: 'darts', targetScore: 501 } as const;

pressOnFakeClock();

beforeEach(async () => {
  resetApp();
  resetRouter();
  await testApp().services.templates.save(DARTS);
  for (const name of ['Ana', 'Ben']) await testApp().services.players.save({ name, avatar: 'superhero' });
  setParams({ templateId: 'darts' });
});

describe('a new darts game', () => {
  it('is played from the start, exit and input chosen, the saved game left as it is', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.toRules }));

    await userEvent.press(screen.getByRole('radio', { name: '301' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Master' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Clavier' }));
    expect(screen.getByRole('radio', { name: '301' })).toBeChecked();
    expect(screen.getByText(fr.darts.exitHints.master)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: /Lancer la partie/ }));

    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
    expect(testApp().store.getState().games[0]?.rulesSnapshot).toMatchObject({ targetScore: 301, darts: { exit: 'master', input: 'keypad' } });
    const saved = testApp()
      .store.getState()
      .templates.find((t) => t.id === DARTS.id);
    expect(saved).toMatchObject({ targetScore: 501 });
    expect(saved?.darts).toBeUndefined();
  });
});
