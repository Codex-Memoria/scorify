import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent } from '@testing-library/react-native';
import GameScreen from '@/features/play/screens/GameScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { heardAnnouncements, openDialogs } from '@/test/a11y';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

/** A game of Ana and Ben to 100 with one round played, opened on the game screen the way the end screen sends the player back to it. */
async function openGame(params: Readonly<Record<string, string>> = {}): Promise<void> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: { ...QUICK_RULES, targetScore: 100 },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  await services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 10])));
  setParams({ id: game.id, ...params });
  await renderApp(<GameScreen />);
}

const target = () => screen.queryByLabelText(`${fr.end.reopenedTitle}. ${fr.end.reopenedTarget(100)}`);

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('reopened game banner', () => {
  it('says nothing when the game was not reopened', async () => {
    await openGame();

    expect(screen.queryByText(fr.end.reopenedTitle)).toBeNull();
  });

  it('tells why the game plays on, in the screen and not in a dialog, said as it appears', async () => {
    const said = heardAnnouncements();

    await openGame({ reopened: 'target' });

    expect(target()).toHaveProp('accessibilityRole', 'text');
    expect(target()).toHaveProp('accessibilityLiveRegion', 'polite');
    expect(screen.getByText(fr.end.reopenedTarget(100), { exact: false })).toBeOnTheScreen();
    expect(said).toContain(`${fr.end.reopenedTitle}. ${fr.end.reopenedTarget(100)}`);
    expect(openDialogs(screen)).toEqual([]);
    expect(screen.queryByRole('button', { name: fr.common.ok })).toBeNull();
  });

  it('tells the rule whose end does not hold', async () => {
    await openGame({ reopened: 'rule' });

    expect(screen.getByLabelText(`${fr.end.reopenedTitle}. ${fr.end.reopenedRule}`)).toBeOnTheScreen();
  });

  it('ignores a reason it does not know', async () => {
    await openGame({ reopened: 'whatever' });

    expect(screen.queryByText(fr.end.reopenedTitle)).toBeNull();
  });

  it('stays however long the player waits, there being no timer', async () => {
    await openGame({ reopened: 'target' });

    await act(() => jest.advanceTimersByTime(10 * 60 * 1000));

    expect(target()).toBeOnTheScreen();
  });

  it('goes when the player opens the next round', async () => {
    await openGame({ reopened: 'target' });

    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.title(2) }));

    expect(target()).toBeNull();
  });

  it('goes when the player opens the menu', async () => {
    await openGame({ reopened: 'target' });

    await userEvent.press(screen.getByRole('button', { name: fr.game.options }));

    expect(target()).toBeNull();
  });
});
