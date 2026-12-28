import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { DeviceEventEmitter, Platform, ScrollView, View } from 'react-native';
import type { GameId } from '@/domain/game/ids';
import { SEAT_NAME_MAX_LENGTH } from '@/domain/game/playerNames';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import PlayerOrderScreen from '@/features/play/screens/PlayerOrderScreen';
import fr from '@/i18n/fr';
import type { HostElement } from '@/test/hostElements';
import { KEYBOARD_HEIGHT_PT, bottomPaddingUnderKeyboard } from '@/test/keyboardPadding';
import { stopMeasuringViews } from '@/test/measuredViews';
import { atTextSize } from '@/test/atTextSize';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

/** Starts a game of Ana and Ben, the route's game, and gives its id. */
async function openGame(rules: Partial<Rules> = {}): Promise<GameId> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Test',
    rules: { ...QUICK_RULES, ...rules },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });

  return game.id;
}

const moveUp = (name: string): HostElement => screen.getByRole('button', { name: fr.common.moveUp(name) });
const moveDown = (name: string): HostElement => screen.getByRole('button', { name: fr.common.moveDown(name) });
/** The names of the seats, in the order the list shows them. */
const seatNames = (): (string | undefined)[] => screen.getAllByText(/^(Ana|Ben)$/).map((name) => name.children.join(''));

interface WindowSizes {
  viewportHeightPt: number;
  blockHeightPt: number;
}

/**
 * Gives the mocked native views the window rects they never report: the list from 100 pt, its content from 40 pt,
 * and the guest block, 380 pt down. Returns the sizes, which a test may change as the page lays out again.
 */
function measureWindow(sizes: WindowSizes): WindowSizes {
  const content = { measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => callback(0, 40, 360, 1200) };
  const innerViewOf = jest.mocked(ScrollView.prototype.getInnerViewRef).mockReturnValue(content);
  // The mocked native views share one `measureInWindow`: the list's scroll view, the one asked for its content, is told apart by `this`.
  jest.mocked(View.prototype.measureInWindow).mockImplementation(function (this: unknown, callback: (...rect: number[]) => void) {
    callback(...(innerViewOf.mock.contexts.includes(this) ? [0, 100, 360, sizes.viewportHeightPt] : [0, 380, 360, sizes.blockHeightPt]));
  });
  return sizes;
}

/** The scroll view's host node around `element`, the one that gets the layout event. */
function scrollViewAround(element: HostElement): HostElement {
  for (let node = element.parent; node; node = node.parent) {
    if (node.type === 'RCTScrollView') return node;
  }
  throw new Error('no scroll view around the element');
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

const keyboardFrame = { height: KEYBOARD_HEIGHT_PT, screenY: 481, screenX: 0, width: 360 };
const keyboardEvent = { duration: 250, easing: 'keyboard', startCoordinates: keyboardFrame, endCoordinates: keyboardFrame };

afterEach(async () => {
  jest.restoreAllMocks();
  // The native views of the jest preset share their mocked methods across tests.
  stopMeasuringViews();
  jest.mocked(ScrollView.prototype.getInnerViewRef).mockReset();
  jest.mocked(ScrollView.prototype.scrollTo).mockClear();
  await act(async () => void DeviceEventEmitter.emit('keyboardDidHide', keyboardEvent));
});

describe('player order screen', () => {
  it('gives a name the whole width at large text sizes, its buttons under it', async () => {
    atTextSize(1.3);
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    expect(screen.getByText('Ana')).not.toHaveProp('numberOfLines', 1);
    expect(screen.getByText('Ana').parent).not.toContainElement(moveDown('Ana'));
  });

  it('lets a guest join a game that is open', async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    await userEvent.type(screen.getByLabelText(fr.order.guestName), 'Cléo');
    await userEvent.press(screen.getByRole('button', { name: fr.order.addGuest }));

    expect(await screen.findByText('Cléo')).toBeOnTheScreen();
  });

  it('names what the order is for as the game names its rounds', async () => {
    await openGame({ calculator: 'petanque' });
    await renderApp(<PlayerOrderScreen />);

    expect(screen.getByText(fr.roundWords.mene.orderHint)).toBeOnTheScreen();
  });

  it('lets a player leave a game that is open', async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.order.removeSeat('Ana') }));
    await userEvent.press(await screen.findByRole('button', { name: fr.order.removeConfirm }));
    await waitFor(() => expect(screen.queryByText('Ana')).not.toBeOnTheScreen());
  });

  it('seats a registered player with a tap on their row', async () => {
    await openGame();
    await testApp().services.players.save({ name: 'Zoé', avatar: 'wizard' });
    await renderApp(<PlayerOrderScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.order.addPlayer('Zoé') }));

    await waitFor(() => expect(screen.queryByRole('button', { name: fr.order.addPlayer('Zoé') })).not.toBeOnTheScreen());
    expect(await screen.findByText('Zoé')).toBeOnTheScreen();
  });

  it('keeps the guest add button disabled until a name is typed', async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);
    expect(screen.getByRole('button', { name: fr.order.addGuest })).toBeDisabled();

    await userEvent.type(screen.getByLabelText(fr.order.guestName), 'Dan');

    expect(screen.getByRole('button', { name: fr.order.addGuest })).toBeEnabled();
  });

  it('holds the guest name to 20 characters, counted under the field', async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    await userEvent.type(screen.getByLabelText(fr.order.guestName), 'Cléo');

    expect(screen.getByLabelText(fr.order.guestName).props.maxLength).toBe(SEAT_NAME_MAX_LENGTH);
    expect(screen.getByText('4 / 20', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByHintText(fr.common.maxCharacters(SEAT_NAME_MAX_LENGTH))).toBe(screen.getByLabelText(fr.order.guestName));
  });

  it('offers no way to add or remove a player when the game fixes who plays', async () => {
    await openGame({ calculator: 'tarot', minPlayers: 3, maxPlayers: 5 });
    await renderApp(<PlayerOrderScreen />);

    expect(screen.queryByLabelText(fr.order.guestName)).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.order.removeSeat('Ana') })).not.toBeOnTheScreen();
  });

  it('lifts its guest field and its footer above the keyboard', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    expect(await bottomPaddingUnderKeyboard(screen.getByRole('button', { name: fr.whoStarts.title }))).toBe(KEYBOARD_HEIGHT_PT);
  });

  it("scrolls the list so the guest field's counter shows above the footer once the keyboard is up", async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);
    measureWindow({ viewportHeightPt: 400, blockHeightPt: 140 });

    await fireEvent(screen.getByLabelText(fr.order.guestName), 'focus');
    await act(async () => void DeviceEventEmitter.emit('keyboardDidShow', keyboardEvent));

    expect(ScrollView.prototype.scrollTo).toHaveBeenCalledWith({ y: 80, animated: true });
  });

  it('scrolls again when the list shrinks to make room for the keyboard', async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);
    const page = measureWindow({ viewportHeightPt: 400, blockHeightPt: 100 });
    await fireEvent(screen.getByLabelText(fr.order.guestName), 'focus');
    await act(async () => void DeviceEventEmitter.emit('keyboardDidShow', keyboardEvent));
    expect(ScrollView.prototype.scrollTo).not.toHaveBeenCalled();

    page.viewportHeightPt = 300;
    const layout = { x: 0, y: 100, width: 360, height: page.viewportHeightPt };
    await fireEvent(scrollViewAround(screen.getByLabelText(fr.order.guestName)), 'layout', { nativeEvent: { layout } });

    expect(ScrollView.prototype.scrollTo).toHaveBeenCalledWith({ y: 140, animated: true });
  });

  it.each(['babyfoot', 'perPoint'] as const)('offers no draw for who starts to a %s game, only the way back', async (calculator) => {
    await openGame({ calculator, targetScore: 10 });

    await renderApp(<PlayerOrderScreen />);

    expect(screen.queryByRole('button', { name: fr.whoStarts.title })).toBeNull();
    expect(screen.getByRole('button', { name: fr.common.ok })).toBeOnTheScreen();
  });

  it('hands over to the starter draw of its game, which closes back to the game', async () => {
    const id = await openGame();
    await renderApp(<PlayerOrderScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.whoStarts.title }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/who-starts', params: { id } });
  });

  it('moves a seat down with its down button', async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    await userEvent.press(moveDown('Ana'));

    await waitFor(() => expect(seatNames()).toEqual(['Ben', 'Ana']));
  });

  it('moves a seat up with its up button', async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    await userEvent.press(moveUp('Ben'));

    await waitFor(() => expect(seatNames()).toEqual(['Ben', 'Ana']));
  });

  it('disables the up button of the first seat and the down button of the last', async () => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    expect(moveUp('Ana')).toBeDisabled();
    expect(moveDown('Ben')).toBeDisabled();
    expect(moveDown('Ana')).toBeEnabled();
    expect(moveUp('Ben')).toBeEnabled();
  });

  it.each([
    ['the header action', fr.common.close],
    ['the OK button', fr.common.ok],
  ])('goes back with %s', async (_control, name) => {
    await openGame();
    await renderApp(<PlayerOrderScreen />);

    await userEvent.press(screen.getByRole('button', { name }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
