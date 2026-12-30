import { AccessibilityInfo, Dimensions } from 'react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import DartsSheet from '@/features/round-entry/darts/screens/DartsSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';
import { seatIdsOf } from '@/test/seats';

/** Alice and Bruno at 101, double out unless `darts` says otherwise, Alice to throw. */
function startGame(darts: Rules['darts'] = {}): Promise<Game> {
  return testApp().services.games.start({
    templateId: null,
    name: 'Fléchettes',
    rules: { ...QUICK_RULES, calculator: 'darts', targetScore: 101, darts },
    participants: ['Alice', 'Bruno'].map((guestName, color) => ({ guestName, color })),
  });
}

async function openSheet(game: Game): Promise<void> {
  setParams({ id: game.id });
  await renderApp(<DartsSheet />);
}

/** The sheet on its keypad, where each key is named by its text, the ring said after it. */
async function openKeypad(game: Game): Promise<void> {
  await openSheet(game);
  await userEvent.press(screen.getByRole('button', { name: 'Clavier' }));
}

/** A touch-only shape of the board, its zoom or its bulls. */
const touchOnly = (testID: string) => screen.getByTestId(testID, { includeHiddenElements: true });

/** A dart on the board: its sector, then its ring on the zoom. */
async function boardDart(sector: number, ring: 'single' | 'double' | 'triple'): Promise<void> {
  await userEvent.press(touchOnly(`sector-${sector}`));
  await userEvent.press(touchOnly(`segment-${ring}-${sector}`));
}

/** A dart on the keypad: its ring, then its key. */
async function keypadDart(ring: 'Simple' | 'Double' | 'Triple', key: string): Promise<void> {
  await userEvent.press(screen.getByRole('radio', { name: ring }));
  await userEvent.press(screen.getByRole('button', { name: key }));
}

/** The phone's text at `fontScale` on a 390 dp screen, the width of the cases in `docs/fr/ACCESSIBILITY.md`. */
function atTextSizeOn390dp(fontScale: number): void {
  jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 390, height: 844, scale: 3, fontScale });
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Darts sheet on the keypad', () => {
  it('shows the winner and takes no more darts on a running game that already holds a winning visit', async () => {
    const game = await startGame({ visits: 1 });
    const [alice] = seatIdsOf(game, 2);
    const winningVisit = {
      by: alice,
      darts: [
        { sector: 17, ring: 'triple' },
        { sector: 25, ring: 'double' },
      ],
    } as const;
    testApp()
      .store.getState()
      .putGame({ ...game, rounds: [{ index: 1, scores: { [alice]: 101 }, darts: winningVisit }] });

    await openKeypad(game);

    expect(screen.getByText('Gagne la partie')).toBeOnTheScreen();
    expect(screen.queryByText('Au lancer')).toBeNull();
    expect(screen.queryByText(fr.roundWords.round.lastRound)).toBeNull();
    expect(screen.getByRole('button', { name: '20' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Valider la volée' })).toBeDisabled();
  });

  it('suggests no finish under double in before the opening double', async () => {
    await openKeypad(await startGame({ entry: 'double' }));

    expect(screen.getByText('Reste 101 · 3 fléchettes')).toBeOnTheScreen();
    expect(screen.queryByText('T17 · Bull')).toBeNull();
  });

  it('shows the visit out of the visit limit, warns the last thrower, and ends the game once each player has thrown it', async () => {
    await openKeypad(await startGame({ visits: 1 }));
    expect(screen.getByText('101 · sortie double · volée 1/1')).toBeOnTheScreen();
    expect(screen.getByLabelText('101, sortie double, volée 1 sur 1')).toBeOnTheScreen();

    expect(screen.queryByText(fr.roundWords.round.lastRound)).toBeNull();
    await keypadDart('Triple', '20');
    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la volée' })));
    expect(testApp().store.getState().games[0]?.status).toBe('running');
    expect(await screen.findByText(fr.roundWords.round.lastRound)).toBeOnTheScreen();
    await keypadDart('Simple', '5');
    await userEvent.press(screen.getByRole('button', { name: 'Valider la volée' }));
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));

    expect(testApp().store.getState().games[0]).toMatchObject({ status: 'finished', endReason: 'maxRounds' });
  });
});

describe('Darts sheet on the board', () => {
  it('zooms on the sector tapped between its neighbours, and goes back to the whole board', async () => {
    await openSheet(await startGame());
    await userEvent.press(touchOnly('sector-6'));

    for (const sector of [13, 6, 10]) expect(touchOnly(`segment-double-${sector}`)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Cible entière' }));
    expect(touchOnly('dartboard')).toBeOnTheScreen();
  });

  it('gives the two bulls to a tap near the centre', async () => {
    await openSheet(await startGame());
    await boardDart(17, 'triple');
    await userEvent.press(touchOnly('bull'));
    await userEvent.press(touchOnly('bull-double'));

    expect(screen.getByText('Alice finit à 0 et gagne !')).toBeOnTheScreen();
  });

  it('enters a miss from the zoom, which goes back to the board rather than remove a dart', async () => {
    await openSheet(await startGame());
    await userEvent.press(touchOnly('sector-20'));
    expect(screen.queryByRole('button', { name: 'Retirer' })).toBeNull();
    await userEvent.press(screen.getByRole('button', { name: 'À côté' }));
    expect(screen.getByLabelText('1re fléchette\u00a0: À côté, 0 point')).toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: 'Retirer' }));
    expect(screen.getByLabelText('1re fléchette, à lancer')).toBeOnTheScreen();
  });

  it('stacks the two bulls with large text', async () => {
    atTextSizeOn390dp(1.353);
    await openSheet(await startGame());
    await userEvent.press(touchOnly('bull'));

    expect(touchOnly('bull-single').parent).toHaveStyle({ flexDirection: 'column' });
  });
});

describe('Darts sheet for assistive technologies', () => {
  it('opens on the keypad while a screen reader runs, the board being touch only', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValueOnce(true);
    await openSheet(await startGame());

    await waitFor(() => expect(screen.getByRole('button', { name: '20' })).toBeOnTheScreen());
    expect(screen.queryByRole('button', { name: 'Cible' })).toBeNull();
  });

  it('enters a double or a treble from a number key’s actions, the ring left as it is', async () => {
    await openKeypad(await startGame());

    await fireEvent(screen.getByRole('button', { name: '20' }), 'accessibilityAction', { nativeEvent: { actionName: 'magicTap' } });
    expect(screen.getByLabelText('1re fléchette, à lancer')).toBeOnTheScreen();
    await fireEvent(screen.getByRole('button', { name: '20' }), 'accessibilityAction', { nativeEvent: { actionName: 'triple' } });

    expect(screen.getByLabelText('1re fléchette\u00a0: Triple 20, 60 points')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Simple' })).toBeChecked();
  });

  it('keeps five numbers to a row with large text, the bottom keys two to a row', async () => {
    // 288 dp of usable width: the large tier of decision 0014.
    atTextSizeOn390dp(1.353);
    await openKeypad(await startGame());

    const rowOf = (key: string) => screen.getByRole('button', { name: key }).parent;
    expect(rowOf('5')).toBe(rowOf('1'));
    expect(rowOf('6')).not.toBe(rowOf('1'));
    expect(rowOf('À côté')).toBe(rowOf('25'));
    expect(rowOf('Retirer')).not.toBe(rowOf('25'));
  });
});

describe('Darts sheet', () => {
  it('opens on the keypad when the game says so, the board still a tap away', async () => {
    await openSheet(await startGame({ input: 'keypad' }));

    expect(screen.getByRole('button', { name: '20' })).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Cible' }));
    expect(touchOnly('dartboard')).toBeOnTheScreen();
  });

  it('counts the visits only, not a round already entered freely', async () => {
    const game = await startGame();
    await testApp().services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 20])));
    await openKeypad(game);

    expect(screen.getByText('Volée · Alice')).toBeOnTheScreen();
    expect(screen.getByText('Reste 101 · 3 fléchettes')).toBeOnTheScreen();
  });
});
