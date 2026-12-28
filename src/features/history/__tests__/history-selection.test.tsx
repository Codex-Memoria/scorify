import React from 'react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import HistoryScreen from '@/features/history/screens/HistoryScreen';
import type { Game } from '@/domain/game/types';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { installBackButton } from '@/test/backButton';
import { holdFinger, releaseFinger } from '@/test/holdFinger';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
/** The saved game the games are played from: the history tells them apart by name, a quick game having none. */
const SAVED_GAME = toTemplateId('saved');
const backButton = installBackButton();

/** Starts a game in progress of each name, with a round played so that it has something to lose. */
async function startRunning(...names: readonly string[]): Promise<readonly Game[]> {
  const { games } = testApp().services;
  const started: Game[] = [];
  for (const name of names) {
    const game = await games.start({ templateId: SAVED_GAME, name, rules: QUICK_RULES, participants: guests });
    started.push(await games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 10]))));
  }
  return started;
}

async function startFinished(name: string): Promise<void> {
  const [game] = await startRunning(name);
  await testApp().services.games.finish(required(game, 'game').id);
}

/** The names of the games kept, in alphabetical order. */
const gamesInStore = (): string[] =>
  testApp()
    .store.getState()
    .games.map((g) => g.name)
    .sort();

/** A game's row, whichever way it is read: a button to open it, or a checkbox while games are selected. */
const rowOf = (name: string, role: 'button' | 'checkbox' = 'checkbox') => screen.getByRole(role, { name: new RegExp(`^${name},`) });

const deleteButton = (count: number) => screen.getByRole('button', { name: fr.history.deleteSelected(count) });

/** React Native's own delay before a held press becomes a long press, which `userEvent` does not wait out between renders. */
const LONG_PRESS_DELAY_MS = 500;

/**
 * Starts selecting with a long press on the game's row: held past the long press delay, the screen drawing what it started to select,
 * then lifted, the order on a phone, where Pressability decides at release whether the press still counts.
 */
async function holdAndRelease(name: string): Promise<void> {
  const row = rowOf(name, 'button');
  await holdFinger(row);
  await act(() => jest.advanceTimersByTime(LONG_PRESS_DELAY_MS));
  await releaseFinger(row);
}

/** The dialog's « Annuler », drawn after the bar's one of the same name. */
async function dialogCancel(): Promise<ReturnType<typeof screen.getByRole>> {
  const buttons = await screen.findAllByRole('button', { name: fr.confirm.cancel });
  return required(buttons.at(-1), 'dialog cancel button');
}

/** Presses « Supprimer (N) » then the dialog's « Supprimer », as a player confirms. */
async function confirmDeletion(count: number): Promise<void> {
  await userEvent.press(deleteButton(count));
  await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('selecting games in progress to delete', () => {
  it('starts with the game in progress that is long pressed, which it selects', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);

    await holdAndRelease('Uno');

    expect(rowOf('Uno')).toBeChecked();
    expect(rowOf('Skyjo')).not.toBeChecked();
    expect(deleteButton(1)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.common.cancel })).toBeOnTheScreen();
  });

  it('keeps the long pressed game selected when the finger lifts, not toggling it back with the press', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);

    await holdAndRelease('Uno');

    expect(rowOf('Uno')).toBeChecked();
    expect(deleteButton(1)).toBeOnTheScreen();
  });

  it('toggles a game by a long press as by a press while games are selected', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');

    await userEvent.longPress(rowOf('Skyjo'));

    expect(rowOf('Skyjo')).toBeChecked();
    expect(rowOf('Uno')).toBeChecked();
  });

  it('starts through the screen reader’s « select » action as well', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);

    await fireEvent(rowOf('Skyjo', 'button'), 'accessibilityAction', { nativeEvent: { actionName: 'select' } });

    expect(rowOf('Skyjo')).toBeChecked();
    expect(deleteButton(1)).toBeOnTheScreen();
  });

  it('offers no checkbox, and no bar, while games are only browsed', async () => {
    await startRunning('Skyjo');
    await renderApp(<HistoryScreen />);

    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button', { name: fr.common.cancel })).toBeNull();
  });

  it('selects and deselects a game in progress by a press, each one counted', async () => {
    await startRunning('Skyjo', 'Uno', 'Dixit');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');

    await userEvent.press(rowOf('Skyjo'));
    expect(deleteButton(2)).toBeOnTheScreen();
    await userEvent.press(rowOf('Uno'));

    expect(rowOf('Uno')).not.toBeChecked();
    expect(rowOf('Skyjo')).toBeChecked();
    expect(deleteButton(1)).toBeOnTheScreen();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('disables « Supprimer » when no game is selected, and keeps selecting', async () => {
    await startRunning('Skyjo');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Skyjo');

    await userEvent.press(rowOf('Skyjo'));

    expect(deleteButton(0)).toBeDisabled();
    expect(rowOf('Skyjo')).toBeOnTheScreen();
  });

  it('keeps the finished games visible and inert, however they are pressed', async () => {
    await startFinished('Dixit');
    await startRunning('Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');
    const finished = rowOf('Dixit', 'button');

    await userEvent.press(finished);
    await userEvent.longPress(finished);

    expect(finished).toBeDisabled();
    expect(router.push).not.toHaveBeenCalled();
    expect(deleteButton(1)).toBeOnTheScreen();
  });

  it('counts only the games in progress that the filters show', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');
    await userEvent.press(rowOf('Skyjo'));
    expect(deleteButton(2)).toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: /^Filtres/ }));
    await userEvent.press(within(screen.getByLabelText('Jeu')).getByRole('radio', { name: 'Uno' }));
    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));

    expect(deleteButton(1)).toBeOnTheScreen();
  });

  it('starts again from nothing once left', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');
    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    await holdAndRelease('Skyjo');

    expect(deleteButton(1)).toBeOnTheScreen();
    expect(rowOf('Uno')).not.toBeChecked();
  });
});

describe('leaving the selection', () => {
  it('keeps every game when « Annuler » is pressed', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button', { name: fr.common.cancel })).toBeNull();
    expect(gamesInStore()).toEqual(['Skyjo', 'Uno']);
  });

  it('takes the back gesture while selecting, leaving the selection rather than the screen', async () => {
    await startRunning('Skyjo');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Skyjo');

    let isTaken = false;
    await act(() => {
      isTaken = backButton.press();
    });

    expect(isTaken).toBe(true);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(gamesInStore()).toEqual(['Skyjo']);
  });

  it('leaves the back gesture alone while games are only browsed', async () => {
    await startRunning('Skyjo');
    await renderApp(<HistoryScreen />);

    expect(backButton.press()).toBe(false);
  });
});

describe('deleting the selected games', () => {
  it('asks first, in the plural, and deletes nothing yet', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');
    await userEvent.press(rowOf('Skyjo'));

    await userEvent.press(deleteButton(2));

    expect(await screen.findByText('Supprimer 2 parties en cours ?')).toBeOnTheScreen();
    expect(screen.getByText('Leurs tours seront perdus.')).toBeOnTheScreen();
    expect(await dialogCancel()).toBeOnTheScreen();
    expect(gamesInStore()).toHaveLength(2);
  });

  it('asks in the singular for one game', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');

    await userEvent.press(deleteButton(1));

    expect(await screen.findByText('Supprimer 1 partie en cours ?')).toBeOnTheScreen();
    expect(screen.getByText('Ses tours seront perdus.')).toBeOnTheScreen();
  });

  it('deletes the selected games once confirmed, and leaves the selection without a podium', async () => {
    await startRunning('Skyjo', 'Uno', 'Dixit');
    await startFinished('Mölkky');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');
    await userEvent.press(rowOf('Dixit'));

    await confirmDeletion(2);

    await waitFor(() => expect(gamesInStore()).toEqual(['Mölkky', 'Skyjo']));
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByRole('button', { name: /^Skyjo,/ })).toBeOnTheScreen();
    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('keeps the games and the selection when the deletion is cancelled', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');
    await userEvent.press(deleteButton(1));

    await userEvent.press(await dialogCancel());

    expect(gamesInStore()).toHaveLength(2);
    expect(rowOf('Uno')).toBeChecked();
  });

  it('deletes the games one at a time, never two at once', async () => {
    await startRunning('Skyjo', 'Uno', 'Dixit');
    const { db } = testApp();
    const deleteGame = db.deleteGame;
    let running = 0;
    let mostAtOnce = 0;
    db.deleteGame = async (id) => {
      running += 1;
      mostAtOnce = Math.max(mostAtOnce, running);
      await Promise.resolve();
      await deleteGame(id);
      running -= 1;
    };
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Skyjo');
    await userEvent.press(rowOf('Uno'));
    await userEvent.press(rowOf('Dixit'));

    await confirmDeletion(3);

    await waitFor(() => expect(gamesInStore()).toEqual([]));
    expect(mostAtOnce).toBe(1);
  });

  it('disables « Supprimer » while the selected games are being deleted', async () => {
    await startRunning('Skyjo', 'Uno');
    const { db } = testApp();
    const deleteGame = db.deleteGame;
    let endDeletion: () => void = () => undefined;
    const deletionEnds = new Promise<void>((resolve) => {
      endDeletion = resolve;
    });
    db.deleteGame = async (id) => {
      await deletionEnds;
      await deleteGame(id);
    };
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Skyjo');
    await confirmDeletion(1);

    expect(deleteButton(1)).toBeDisabled();

    await act(() => endDeletion());
    await waitFor(() => expect(gamesInStore()).toEqual(['Uno']));
  });

  it('deletes the others, says it went wrong, and logs the failure with its cause when one cannot be deleted', async () => {
    const [stuck] = await startRunning('Skyjo', 'Uno');
    const { db } = testApp();
    const deleteGame = db.deleteGame;
    db.deleteGame = (id) => (id === required(stuck, 'game').id ? Promise.reject(new Error('disk full')) : deleteGame(id));
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Skyjo');
    await userEvent.press(rowOf('Uno'));

    await confirmDeletion(2);

    expect(await screen.findByText(fr.errors.actionFailed)).toBeOnTheScreen();
    expect(gamesInStore()).toEqual(['Skyjo']);
    expect(testApp().errorLog.entries.map((entry) => entry.error)).toEqual([
      expect.objectContaining({
        message: '1 of 2 games not deleted',
        cause: [
          expect.objectContaining({
            message: `Game ${required(stuck, 'game').id} not deleted`,
            cause: expect.objectContaining({ message: 'disk full' }),
          }),
        ],
      }),
    ]);
  });

  it('keeps selecting the game that could not be deleted, so that it can be tried again', async () => {
    const [stuck] = await startRunning('Skyjo', 'Uno');
    const { db } = testApp();
    const deleteGame = db.deleteGame;
    db.deleteGame = (id) => (id === required(stuck, 'game').id ? Promise.reject(new Error('disk full')) : deleteGame(id));
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Skyjo');
    await userEvent.press(rowOf('Uno'));
    await confirmDeletion(2);
    await userEvent.press(await screen.findByRole('button', { name: fr.common.ok }));

    expect(rowOf('Skyjo')).toBeChecked();
    expect(deleteButton(1)).toBeOnTheScreen();
  });
});
