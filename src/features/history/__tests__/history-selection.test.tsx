import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import HistoryScreen from '@/features/history/screens/HistoryScreen';
import type { Game } from '@/domain/game/types';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { holdFinger, releaseFinger } from '@/test/holdFinger';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
/** The saved game the games are played from: the history tells them apart by name, a quick game having none. */
const SAVED_GAME = toTemplateId('saved');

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
  it('toggles a game by a long press as by a press while games are selected', async () => {
    await startRunning('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Uno');

    await userEvent.longPress(rowOf('Skyjo'));

    expect(rowOf('Skyjo')).toBeChecked();
    expect(rowOf('Uno')).toBeChecked();
  });

  it('disables « Supprimer » when no game is selected, and keeps selecting', async () => {
    await startRunning('Skyjo');
    await renderApp(<HistoryScreen />);
    await holdAndRelease('Skyjo');

    await userEvent.press(rowOf('Skyjo'));

    expect(deleteButton(0)).toBeDisabled();
    expect(rowOf('Skyjo')).toBeOnTheScreen();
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
});

describe('deleting the selected games', () => {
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
