import React from 'react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import GameScreen from '@/features/play/screens/GameScreen';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { firstOf, required } from '@/test/required';
import { resetRouter, router, setFocused, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';
import { classic } from '@/theme/themes';

// The « + » is findable and adds no text to a button's name; every other icon draws nothing.
const mockPlusIconId = 'plus-icon';
jest.mock('lucide-react-native', () => {
  const { Icon, iconModule } = jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock');
  return iconModule({ Plus: ({ size }: { readonly size: number }) => <Icon size={size} testID={mockPlusIconId} /> });
});

/** A quick game of two guests with `rounds` played, opened on the game screen. */
async function openGame(rounds: number): Promise<GameId> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  for (let r = 0; r < rounds; r++) await services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 10])));
  setParams({ id: game.id });
  await renderApp(<GameScreen />);
  return game.id;
}

const gameOf = (id: GameId) =>
  testApp()
    .store.getState()
    .games.find((g) => g.id === id);

/** Opens the options menu and picks `entry`. */
async function pickInMenu(entry: string): Promise<void> {
  await userEvent.press(screen.getByRole('button', { name: fr.game.options }));
  await userEvent.press(screen.getByRole('menuitem', { name: entry }));
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('game screen actions', () => {
  it('names the next round button after the round to enter, with its « + »', async () => {
    await openGame(2);

    const button = screen.getByRole('button', { name: fr.roundWords.round.title(3) });
    expect(within(button).getByTestId(mockPlusIconId)).toBeOnTheScreen();
  });

  it('finishes the game once confirmed', async () => {
    const id = await openGame(1);

    await userEvent.press(screen.getByRole('button', { name: fr.game.finish }));
    // The dialog's button, drawn after the footer's one of the same name.
    const [, confirm] = firstOf(await screen.findAllByRole('button', { name: fr.game.finish }), 2, 'finish buttons');
    await userEvent.press(confirm);

    await waitFor(() => expect(gameOf(id)).toMatchObject({ status: 'finished', endReason: 'manual' }));
  });

  it('confirms the end with a filled button, not the red of a deletion: ending a game keeps its scores', async () => {
    await openGame(1);

    await userEvent.press(screen.getByRole('button', { name: fr.game.finish }));

    const [, confirm] = firstOf(await screen.findAllByRole('button', { name: fr.game.finish }), 2, 'finish buttons');
    expect(confirm).toHaveStyle({ backgroundColor: classic.colors.primary });
  });

  it('offers to delete a game without a round instead of finishing it', async () => {
    await openGame(0);

    await userEvent.press(screen.getByRole('button', { name: fr.game.finish }));

    expect(await screen.findByText(fr.game.deleteTitle)).toBeOnTheScreen();
    expect(screen.getByText(fr.roundWords.round.finishEmptyBody)).toBeOnTheScreen();
    expect(screen.queryByText(fr.game.finishTitle)).toBeNull();
    expect(screen.getAllByRole('button', { name: fr.game.finish })).toHaveLength(1);
  });

  it('deletes a game without a round once confirmed, and goes home without finishing it', async () => {
    const id = await openGame(0);

    await userEvent.press(screen.getByRole('button', { name: fr.game.finish }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(gameOf(id)).toBeUndefined());
    expect(router.replace).toHaveBeenCalledWith('/');
  });

  it('keeps a game without a round, still running, when its deletion is cancelled', async () => {
    const id = await openGame(0);

    await userEvent.press(screen.getByRole('button', { name: fr.game.finish }));
    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    expect(gameOf(id)).toMatchObject({ status: 'running', rounds: [] });
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('undoes the last round once confirmed', async () => {
    const id = await openGame(2);

    await pickInMenu(fr.roundWords.round.undoLast);
    await userEvent.press(await screen.findByRole('button', { name: fr.roundWords.round.undoConfirm }));

    await waitFor(() => expect(gameOf(id)?.rounds).toHaveLength(1));
  });

  it('deletes the game once confirmed and goes home', async () => {
    const id = await openGame(1);

    await pickInMenu(fr.game.deleteGame);
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(gameOf(id)).toBeUndefined());
    expect(router.replace).toHaveBeenCalledWith('/');
  });

  it('keeps the game when the deletion is cancelled', async () => {
    const id = await openGame(1);

    await pickInMenu(fr.game.deleteGame);
    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    expect(gameOf(id)).toBeDefined();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('goes home from the back button, leaving the game running', async () => {
    const id = await openGame(1);

    await userEvent.press(screen.getByRole('button', { name: fr.game.backHome }));

    expect(router.replace).toHaveBeenCalledWith('/');
    expect(gameOf(id)).toMatchObject({ status: 'running' });
  });

  it.each([
    ['who starts', fr.whoStarts.title, (id: GameId) => ({ pathname: '/game/[id]/who-starts', params: { id } })],
    ['the playing order', fr.game.order, (id: GameId) => ({ pathname: '/game/[id]/order', params: { id } })],
    ['its rules', fr.gameRules.title, (id: GameId) => ({ pathname: '/game/[id]/rules', params: { id } })],
    ['the last round to correct', fr.roundWords.round.editLast, (id: GameId) => ({ pathname: '/game/[id]/round', params: { id, edit: '2' } })],
  ])('opens %s from the options menu', async (_sheet, entry, href) => {
    const id = await openGame(2);

    await pickInMenu(entry);

    expect(router.push).toHaveBeenCalledWith(href(id));
  });

  it('opens the rules guide of a catalogue game as rules only', async () => {
    const id = await openGame(1);
    const game = required(gameOf(id), 'the game');
    await act(() =>
      testApp()
        .store.getState()
        .putGame({ ...game, catalogId: 'skyjo' })
    );

    await userEvent.press(screen.getByRole('button', { name: fr.guide.open }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/guide', params: { catalogId: 'skyjo', rulesOnly: '1' } });
  });

  it('offers no guide for a game that has none', async () => {
    await openGame(1);

    expect(screen.queryByRole('button', { name: fr.guide.open })).not.toBeOnTheScreen();
  });

  it('heads the podium with the round it stands after', async () => {
    await openGame(2);

    await userEvent.press(screen.getByRole('radio', { name: fr.game.podium }));

    expect(screen.getByText(fr.roundWords.round.after(2))).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: fr.game.sharedLead })).toBeOnTheScreen();
  });
});

describe('game screen of a finish order', () => {
  /** A finish order game of two guests on the game screen, with `placed` seats kept as placed; `deleted` ends it first, then deletes its only round. */
  async function openOrderGame({ placed = 0, deleted = false }: { placed?: number; deleted?: boolean } = {}): Promise<GameId> {
    const { services } = testApp();
    const game = await services.games.start({
      templateId: null,
      name: 'Course',
      rules: { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    const [ana, ben] = seatIdsOf(game, 2);
    if (deleted) {
      await services.games.submitRound(game.id, { [ana]: 1, [ben]: 0 });
      await services.games.deleteRound(game.id, 1);
    }
    if (placed > 0) services.finishOrderDrafts.save(game.id, [[ana]]);
    setParams({ id: game.id });
    await renderApp(<GameScreen />);
    return game.id;
  }

  it('is headed by its counting, not by the end of a game that has none', async () => {
    await openOrderGame();

    expect(screen.getByText(`Course · ${fr.rules.countingFinishOrder}`)).toBeOnTheScreen();
    expect(screen.queryByText(fr.game.endlessLabel('Course'))).not.toBeOnTheScreen();
  });

  it('points its empty board at the button that enters the order, and at the one that resumes it', async () => {
    await openOrderGame();
    expect(screen.getByText(fr.game.noOrder(fr.game.enterOrder))).toBeOnTheScreen();
    expect(screen.queryByText(fr.roundWords.round.emptyBoard(fr.roundWords.round.title(1)))).not.toBeOnTheScreen();
    await screen.unmount();

    await openOrderGame({ placed: 1 });

    expect(screen.getByText(fr.game.orderBegun(1, fr.game.resumeOrder))).toBeOnTheScreen();
    expect(screen.queryByText(fr.game.noOrder(fr.game.resumeOrder))).not.toBeOnTheScreen();
  });

  it('reads each row as the name alone and draws no total before its order is saved, no seat having a place or points yet', async () => {
    await openOrderGame();

    // A guest is still read as one.
    expect(screen.getByLabelText(`Ana, ${fr.common.guest}`)).toBeOnTheScreen();
    expect(screen.getByLabelText(`Ben, ${fr.common.guest}`)).toBeOnTheScreen();
    expect(screen.queryByLabelText(new RegExp(fr.format.ordinal(1)))).not.toBeOnTheScreen();
    expect(screen.queryByText('0')).not.toBeOnTheScreen();
  });

  it('shows no round figure, no leader and no chart tab', async () => {
    await openOrderGame();

    expect(screen.queryByText(fr.roundWords.round.name)).not.toBeOnTheScreen();
    expect(screen.queryByText(fr.game.leading)).not.toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: fr.game.chart })).not.toBeOnTheScreen();
  });

  it('writes no round counter for a finish order', async () => {
    await openOrderGame();

    expect(screen.queryByText(fr.roundWords.round.progress(0))).not.toBeOnTheScreen();
  });

  it('offers to enter the order, and to resume it once a seat is placed', async () => {
    await openOrderGame();
    expect(screen.getByRole('button', { name: fr.game.enterOrder })).toBeOnTheScreen();
    await screen.unmount();

    await openOrderGame({ placed: 1 });

    expect(screen.getByRole('button', { name: fr.game.resumeOrder })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.game.enterOrder })).not.toBeOnTheScreen();
  });

  it('draws no « + » on the button that enters the order: its verb says it, and no round is added', async () => {
    await openOrderGame();

    const button = screen.getByRole('button', { name: fr.game.enterOrder });
    expect(within(button).queryByTestId(mockPlusIconId)).not.toBeOnTheScreen();
  });

  it('offers to resume the order once the sheet it was begun on gives the screen its focus back', async () => {
    const id = await openOrderGame();
    const [ana] = seatIdsOf(required(gameOf(id), 'the game'), 1);
    await act(() => setFocused(false));
    testApp().services.finishOrderDrafts.save(id, [[ana]]);

    await act(() => setFocused(true));

    expect(screen.getByRole('button', { name: fr.game.resumeOrder })).toBeOnTheScreen();
  });

  it('opens the order sheet from its main button', async () => {
    const id = await openOrderGame();

    await userEvent.press(screen.getByRole('button', { name: fr.game.enterOrder }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/finish-order', params: { id } });
  });

  it('opens the order sheet from « Terminer », ending it being placing everyone, and never offers to delete the game', async () => {
    const id = await openOrderGame({ placed: 1 });

    await userEvent.press(screen.getByRole('button', { name: fr.game.finish }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/finish-order', params: { id } });
    expect(screen.queryByText(fr.game.deleteTitle)).not.toBeOnTheScreen();
    expect(gameOf(id)).toMatchObject({ status: 'running', rounds: [] });
  });

  it('plays on once its only round is deleted, offering to enter the order again from nothing', async () => {
    const id = await openOrderGame({ deleted: true });

    expect(gameOf(id)).toMatchObject({ status: 'running', rounds: [] });
    expect(screen.getByRole('button', { name: fr.game.enterOrder })).toBeOnTheScreen();
  });
});
