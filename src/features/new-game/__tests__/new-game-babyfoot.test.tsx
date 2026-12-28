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

const BABYFOOT = { ...QUICK_RULES, id: toTemplateId('babyfoot'), name: 'Baby-foot', calculator: 'babyfoot', targetScore: 3 } as const;

pressOnFakeClock();

beforeEach(async () => {
  resetApp();
  resetRouter();
  await testApp().services.templates.save(BABYFOOT);
  for (const name of ['Ana', 'Ben']) await testApp().services.players.save({ name, avatar: 'superhero' });
  setParams({ templateId: 'babyfoot' });
});

describe('a new baby-foot game', () => {
  it('is played by the federation’s rules until the bar rules are chosen, the saved game left as it is', async () => {
    await renderApp(<NewGameScreen />);
    for (const name of ['Ana', 'Ben']) await userEvent.press(screen.getByRole('checkbox', { name }));
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.toRules }));
    expect(screen.getByRole('radio', { name: fr.barRules.demiChoices.goal })).toBeChecked();
    expect(screen.queryByRole('switch', { name: fr.barRules.repeatedDemi })).not.toBeOnTheScreen();

    await userEvent.press(screen.getByRole('radio', { name: fr.barRules.demiChoices.pending }));
    await userEvent.press(screen.getByRole('switch', { name: fr.barRules.repeatedDemi }));
    await userEvent.press(screen.getByRole('switch', { name: fr.barRules.gamelle }));
    expect(screen.getByText(fr.barRules.demiHints.pending)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: /Lancer la partie/ }));

    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
    expect(testApp().store.getState().games[0]?.rulesSnapshot.babyfoot).toEqual({ demi: 'pending', repeatedDemi: true, gamelle: true });
    expect(
      testApp()
        .store.getState()
        .templates.find((t) => t.id === BABYFOOT.id)?.babyfoot
    ).toBeUndefined();
  });
});
