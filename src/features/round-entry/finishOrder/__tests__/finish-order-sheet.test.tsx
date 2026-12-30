import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import { useFinishOrderSheetScreen } from '@/features/round-entry/finishOrder/hooks/useFinishOrderSheetScreen';
import FinishOrderSheet from '@/features/round-entry/finishOrder/screens/FinishOrderSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, GameRound } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
import { endConfirmation } from '@/test/endConfirmation';
import { styleOf } from '@/test/hostElements';
import { required } from '@/test/required';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp, TestProviders } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';

pressOnFakeClock();

const RULES = { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false } as const;
const NAMES = ['Alice', 'Bruno', 'Chloé', 'David'];

/** A game of finish order for `names`, the route pointing at it. */
async function startGame(names: readonly string[] = NAMES, params: Record<string, string> = {}): Promise<Game> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Uno',
    rules: RULES,
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id, ...params });
  return game;
}

/** Taps each player in turn. */
async function place(...names: string[]): Promise<void> {
  for (const name of names) await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.placeA11y(name) }));
}

/** The width the column of place `place` keeps (1-based): « 1er » and « 2e » alike, so the avatars and names line up. */
function placeColumnWidth(place: number): number {
  const column = required(screen.getByText(fr.format.ordinal(place)).parent?.parent, 'the place column');
  const { minWidth } = styleOf(column);
  if (typeof minWidth !== 'number') throw new Error('The place column has no least width');
  return minWidth;
}

/** The main button, whatever it says while it waits. */
const mainButton = () => screen.getByRole('button', { name: new RegExp(`^${fr.round.validateAndEnd}`) });

/** Confirms the end of the game and returns the round it saves. */
const confirmedRound = (): Promise<GameRound> =>
  roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: fr.round.validateAndEnd })));

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Finish order sheet', () => {
  it('says the place of the player just tapped', async () => {
    const said = heardAnnouncements();
    await startGame();
    await renderApp(<FinishOrderSheet />);

    await place('Alice', 'Bruno');

    expect(said).toEqual([`Alice, ${fr.format.ordinal(1)}`, `Bruno, ${fr.format.ordinal(2)}`]);
  });

  it('ties the next player tapped with the last one placed, then goes back to placing one by one', async () => {
    await startGame();
    await renderApp(<FinishOrderSheet />);
    await place('Alice');

    await userEvent.press(screen.getByRole('switch', { name: fr.finishOrder.tieWith('Alice') }));
    await place('Bruno', 'Chloé');

    expect(screen.getByLabelText(`${fr.format.ordinal(1)}, Bruno`)).toBeOnTheScreen();
    expect(screen.getByLabelText(`${fr.format.ordinal(3)}, Chloé`)).toBeOnTheScreen();
  });

  it('gives every place column the same width at the largest text size too, the width growing with the text', async () => {
    atTextSize(1);
    await startGame();
    await renderApp(<FinishOrderSheet />);
    await place('Alice', 'Bruno');
    const regular = placeColumnWidth(1);
    await screen.unmount();

    atLargestText();
    await renderApp(<FinishOrderSheet />);

    expect(placeColumnWidth(1)).toBe(placeColumnWidth(2));
    expect(placeColumnWidth(1)).toBe(2 * regular);
  });

  it('drops an armed tie when the player it was armed for is taken back', async () => {
    await startGame();
    await renderApp(<FinishOrderSheet />);
    await place('Alice', 'Bruno');
    await userEvent.press(screen.getByRole('switch', { name: fr.finishOrder.tieWith('Bruno') }));

    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.removeA11y('Bruno') }));

    expect(screen.getByRole('switch', { name: fr.finishOrder.tieWith('Alice') })).not.toBeChecked();
    await place('Chloé');
    expect(screen.getByLabelText(`${fr.format.ordinal(2)}, Chloé`)).toBeOnTheScreen();
  });

  it('saves nothing while players are left to place, and says how many are left when the main button is pressed', async () => {
    const said = heardAnnouncements();
    await startGame();
    await renderApp(<FinishOrderSheet />);
    await place('Alice');

    await userEvent.press(mainButton());

    expect(screen.getByText(fr.finishOrder.remaining(fr.common.players(3)))).toBeOnTheScreen();
    expect(said.at(-1)).toBe(fr.finishOrder.remaining(fr.common.players(3)));
    expect(testApp().store.getState().games[0]).toMatchObject({ status: 'running', rounds: [] });
  });

  it('asks to go back to the order, not to a round, in the end confirmation, and saves nothing then', async () => {
    await startGame(['Alice', 'Bruno']);
    await renderApp(<FinishOrderSheet />);
    await place('Alice', 'Bruno');

    await userEvent.press(mainButton());
    const confirmation = await endConfirmation();

    expect(confirmation.getByRole('button', { name: fr.finishOrder.backToOrder })).toBeOnTheScreen();
    expect(confirmation.queryByRole('button', { name: fr.roundWords.round.backToRound })).not.toBeOnTheScreen();
    await userEvent.press(confirmation.getByRole('button', { name: fr.finishOrder.backToOrder }));
    expect(testApp().store.getState().games[0]).toMatchObject({ status: 'running', rounds: [] });
  });

  it('ends the game with the places as ranking points once the last player is placed and the end confirmed', async () => {
    const game = await startGame();
    const [alice, bruno, chloe, david] = seatIdsOf(game, 4);
    await renderApp(<FinishOrderSheet />);
    await place('Alice');
    await userEvent.press(screen.getByRole('switch', { name: fr.finishOrder.tieWith('Alice') }));
    await place('Bruno', 'David', 'Chloé');

    await userEvent.press(mainButton());
    const round = await confirmedRound();

    expect(round.scores).toEqual({ [alice]: 3, [bruno]: 3, [david]: 1, [chloe]: 0 });
    const saved = testApp().store.getState().games[0];
    expect(saved).toMatchObject({ status: 'finished', endReason: 'finishOrder' });
  });

  it('keeps the players placed when the sheet is left, and forgets them once the game is saved', async () => {
    const game = await startGame();
    await renderApp(<FinishOrderSheet />);
    await place('Chloé', 'Alice');

    await screen.unmount();
    await renderApp(<FinishOrderSheet />);

    expect(screen.getByLabelText(`${fr.format.ordinal(1)}, Chloé`)).toBeOnTheScreen();
    expect(screen.getByLabelText(`${fr.format.ordinal(2)}, Alice`)).toBeOnTheScreen();
    await place('Bruno', 'David');
    await userEvent.press(mainButton());
    await confirmedRound();
    expect(testApp().storage.values.has(`order:${game.id}`)).toBe(false);
  });

  it('forgets the kept order when the last player placed is taken back', async () => {
    const game = await startGame();
    await renderApp(<FinishOrderSheet />);
    await place('Alice');
    expect(testApp().storage.values.has(`order:${game.id}`)).toBe(true);

    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.removeA11y('Alice') }));

    expect(testApp().storage.values.has(`order:${game.id}`)).toBe(false);
  });

  it.each([
    { position: 'under', textSize: 'the largest text size', isLargest: true, direction: 'column' },
    { position: 'beside', textSize: 'the usual text size', isLargest: false, direction: 'row' },
  ])('puts the way back $position the player placed at $textSize', async ({ isLargest, direction }) => {
    if (isLargest) atLargestText();
    await startGame();
    await renderApp(<FinishOrderSheet />);

    await place('Alice');

    const line = screen.getByLabelText(`${fr.format.ordinal(1)}, Alice`).parent;
    expect(styleOf(required(line, 'the placed line')).flexDirection).toBe(direction);
  });

  it('closes by its cancel button without saving anything', async () => {
    await startGame();
    await renderApp(<FinishOrderSheet />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('takes no new order in a game that is over, and says where it is corrected', async () => {
    const game = await startGame();
    const [alice, bruno, chloe, david] = seatIdsOf(game, 4);
    await testApp().services.games.submitRound(game.id, { [alice]: 3, [bruno]: 2, [chloe]: 1, [david]: 0 });
    await renderApp(<FinishOrderSheet />);

    expect(screen.getByText(fr.finishOrder.finishedSheet)).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: fr.finishOrder.title })).toBeOnTheScreen();
    expect(screen.queryByText(fr.roundWords.round.finishedSheet)).not.toBeOnTheScreen();
  });
});

describe('Correcting a finish order', () => {
  async function playedGame(): Promise<Game> {
    const game = await startGame(NAMES, { edit: '1' });
    const [alice, bruno, chloe, david] = seatIdsOf(game, 4);
    await testApp().services.games.submitRound(game.id, { [alice]: 3, [bruno]: 2, [chloe]: 2, [david]: 0 });
    return game;
  }

  it('starts from the saved order, ties included, and saves the new one in place of the round', async () => {
    const game = await playedGame();
    const [alice, bruno, chloe, david] = seatIdsOf(game, 4);
    await renderApp(<FinishOrderSheet />);

    expect(screen.getByLabelText(`${fr.format.ordinal(2)}, Bruno`)).toBeOnTheScreen();
    expect(screen.getByLabelText(`${fr.format.ordinal(2)}, Chloé`)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.removeA11y('Alice') }));
    await place('Alice');
    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.saveEdit }));

    await waitFor(() => expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [alice]: 0, [bruno]: 3, [chloe]: 3, [david]: 1 }));
    expect(testApp().store.getState().games[0]).toMatchObject({ status: 'finished', endReason: 'finishOrder' });
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(1);
  });
});

describe('useFinishOrderSheetScreen', () => {
  it('saves nothing when a player is taken back just before the main button', async () => {
    const game = await startGame(['Alice', 'Bruno'], { edit: '1' });
    const [alice, bruno] = seatIdsOf(game, 2);
    await testApp().services.games.submitRound(game.id, { [alice]: 1, [bruno]: 0 });
    const { result } = await renderHook(() => useFinishOrderSheetScreen(), { wrapper: TestProviders });
    const { placed, validate } = shown(result.current);

    await act(async () => {
      placed[0]?.remove();
      validate();
    });

    expect(router.back).not.toHaveBeenCalled();
    expect(shown(result.current).waiting.map((seat) => seat.name)).toEqual(['Alice']);
  });
});
