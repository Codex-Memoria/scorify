import { AccessibilityInfo, Dimensions } from 'react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import DartsSheet from '@/features/round-entry/darts/screens/DartsSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { leaveScreen, left, resetRouter, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { held } from '@/test/held';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { classic, themeList } from '@/theme/themes';
import { heardAnnouncements, modalOf } from '@/test/a11y';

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

/** Alice's visit of one triple 20, recorded then taken back onto the keypad to be corrected. */
async function takeBackTripleTwenty(): Promise<void> {
  await keypadDart('Triple', '20');
  await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la volée' })));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Corriger la volée · Alice' })).toBeOnTheScreen());
  await userEvent.press(screen.getByRole('button', { name: 'Corriger la volée · Alice' }));
  await userEvent.press(screen.getByRole('button', { name: 'Corriger' }));
  await waitFor(() => expect(screen.getByText('Volée · Alice')).toBeOnTheScreen());
}

/** The phone's text at `fontScale` on a 390 dp screen, the width of the cases in `docs/accessibility.md`. */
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
  it('takes each dart off what is left and suggests the ways to finish again after it', async () => {
    await openKeypad(await startGame());
    expect(screen.getByText('Volée · Alice')).toBeOnTheScreen();
    expect(screen.getByText('101 · sortie double · volée 1')).toBeOnTheScreen();
    expect(screen.getByText('Reste 101 · 3 fléchettes')).toBeOnTheScreen();
    expect(screen.getByText('T17 · Bull')).toBeOnTheScreen();

    await keypadDart('Triple', '20');

    expect(screen.getByLabelText('1re fléchette : Triple 20, 60 points')).toBeOnTheScreen();
    expect(screen.getByLabelText('Alice, reste 101, Au lancer, 41 après cette volée')).toBeOnTheScreen();
    expect(screen.getByText('Reste 41 · 2 fléchettes')).toBeOnTheScreen();
    expect(screen.getByText('Recalculé après la 1re')).toBeOnTheScreen();
    expect(screen.getByText('1 · D20')).toBeOnTheScreen();
  });

  it('names each key by its text and says its ring after it', async () => {
    await openKeypad(await startGame());
    await userEvent.press(screen.getByRole('radio', { name: 'Double' }));

    expect(screen.getByRole('button', { name: '20' })).toHaveAccessibilityValue({ text: 'Double' });
    expect(screen.getByRole('button', { name: 'Bull' })).toBeOnTheScreen();
  });

  it('removes the last dart', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '20');

    await userEvent.press(screen.getByRole('button', { name: 'Retirer' }));

    expect(screen.getByText('Reste 101 · 3 fléchettes')).toBeOnTheScreen();
    expect(screen.getByLabelText('1re fléchette, à lancer')).toBeOnTheScreen();
  });

  it('keeps « Retirer » and « Valider la volée » disabled until a dart is in', async () => {
    await openKeypad(await startGame());
    expect(screen.getByRole('button', { name: 'Retirer' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Valider la volée' })).toBeDisabled();

    await keypadDart('Simple', '1');

    expect(screen.getByRole('button', { name: 'Retirer' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Valider la volée' })).toBeEnabled();
  });

  it('takes no dart back while the visit is being saved', async () => {
    await openKeypad(await startGame());
    await keypadDart('Simple', '1');
    const { db } = testApp();
    const saveGame = held(db.saveGame);
    db.saveGame = saveGame.action;

    await userEvent.press(screen.getByRole('button', { name: 'Valider la volée' }));

    expect(screen.getByRole('button', { name: 'Retirer' })).toBeDisabled();
    saveGame.release();
    await waitFor(() => expect(screen.getByText('Volée · Bruno')).toBeOnTheScreen());
  });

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

  it('writes a miss as 0, the bullseye as Bull, and has no triple bull', async () => {
    await openKeypad(await startGame());
    await userEvent.press(screen.getByRole('button', { name: 'À côté' }));
    await keypadDart('Double', 'Bull');

    expect(screen.getByLabelText('1re fléchette : À côté, 0 point')).toBeOnTheScreen();
    expect(screen.getByLabelText('2e fléchette : Bull 50, 50 points')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Triple' }));
    expect(screen.getByRole('button', { name: '25' })).toBeDisabled();
  });

  it('asks to confirm a visit once its three darts are in', async () => {
    await openKeypad(await startGame());
    for (let k = 0; k < 3; k++) await keypadDart('Simple', '1');

    expect(screen.getByText('Reste 98 : valide la volée')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'À côté' })).toBeDisabled();
  });

  it('suggests no finish under double in before the opening double', async () => {
    await openKeypad(await startGame({ entry: 'double' }));

    expect(screen.getByText('Reste 101 · 3 fléchettes')).toBeOnTheScreen();
    expect(screen.queryByText('T17 · Bull')).toBeNull();
  });

  it('cancels a bust visit, one that goes past 0, then passes the darts on', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '20');
    await keypadDart('Triple', '20');

    expect(screen.getByText('Volée annulée : il reste 101')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '20' })).toBeDisabled();
    const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la volée' })));

    expect(Object.values(round.scores)).toEqual([0, 0]);
    expect(round.darts?.darts).toHaveLength(2);
    await waitFor(() => expect(screen.getByText('Volée · Bruno')).toBeOnTheScreen());
  });

  it('ends the game on a finish at exactly 0 with a double', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '17');
    await keypadDart('Double', 'Bull');

    expect(screen.getByText('Alice finit à 0 et gagne !')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Valider la volée' }));
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));

    expect(testApp().store.getState().games[0]?.status).toBe('finished');
  });

  it('asks before the visit that ends the game, naming no winner: the darts have no score to win with', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '17');
    await keypadDart('Double', 'Bull');

    await userEvent.press(screen.getByRole('button', { name: 'Valider la volée' }));

    const dialog = await endConfirmation();
    expect(dialog.getByRole('button', { name: 'Valider et terminer' })).toBeOnTheScreen();
    expect(dialog.queryByText(/gagne/)).toBeNull();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
  });

  it('keeps the darts entered, and saves nothing, when the end is not confirmed', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '17');
    await keypadDart('Double', 'Bull');
    await userEvent.press(screen.getByRole('button', { name: 'Valider la volée' }));

    await userEvent.press((await endConfirmation()).getByRole('button', { name: 'Revenir au tour' }));

    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(screen.getByRole('button', { name: 'Valider la volée' })).toBeEnabled();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
  });

  it('records a visit that ends nothing without asking', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '20');

    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la volée' })));

    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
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

  it('names a double in on the rules line, and counts no dart before the opening double', async () => {
    await openKeypad(await startGame({ entry: 'double' }));
    expect(screen.getByText('101 · entrée double · sortie double · volée 1')).toBeOnTheScreen();

    await keypadDart('Triple', '20');

    expect(screen.getByLabelText('1re fléchette\u00a0: Triple 20, 0 point')).toBeOnTheScreen();
    expect(screen.getByText('Un double pour commencer à compter')).toBeOnTheScreen();
  });
});

describe('Darts sheet on the board', () => {
  it('enters a dart in two taps, its sector on the board then its ring on the zoom', async () => {
    await openSheet(await startGame());
    expect(screen.getByText('Alice 101 · Bruno 101')).toBeOnTheScreen();

    await userEvent.press(touchOnly('sector-20'));
    await userEvent.press(touchOnly('segment-triple-20'));

    expect(screen.getByLabelText('1re fléchette : Triple 20, 60 points')).toBeOnTheScreen();
    expect(touchOnly('dartboard')).toBeOnTheScreen();
  });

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

  it('switches to the keypad and back', async () => {
    await openSheet(await startGame());
    await userEvent.press(screen.getByRole('button', { name: 'Clavier' }));
    await userEvent.press(screen.getByRole('button', { name: 'Cible' }));

    expect(touchOnly('dartboard')).toBeOnTheScreen();
  });

  it('puts « Cible entière » under the step with large text', async () => {
    atTextSizeOn390dp(2.143);
    await openSheet(await startGame());
    await userEvent.press(touchOnly('sector-20'));

    expect(screen.getByRole('button', { name: 'Cible entière' }).parent?.parent).toHaveStyle({ flexDirection: 'column' });
  });

  it('gives « Cible entière » a touch-sized target, its slop reaching no further than its parent', async () => {
    await openSheet(await startGame());
    await userEvent.press(touchOnly('sector-20'));

    expect(screen.getByRole('button', { name: 'Cible entière' }).parent).toHaveStyle({ minHeight: classic.size.touch });
  });

  it('stacks the two bulls with large text', async () => {
    atTextSizeOn390dp(1.353);
    await openSheet(await startGame());
    await userEvent.press(touchOnly('bull'));

    expect(touchOnly('bull-single').parent).toHaveStyle({ flexDirection: 'column' });
  });

  it('takes no dart on the zoom while the visit is being saved', async () => {
    await openSheet(await startGame());
    await boardDart(20, 'triple');
    const { db } = testApp();
    const saveGame = held(db.saveGame);
    db.saveGame = saveGame.action;
    await userEvent.press(touchOnly('sector-1'));
    await userEvent.press(screen.getByRole('button', { name: 'Valider la volée' }));

    await userEvent.press(touchOnly('segment-triple-1'));
    expect(screen.getByLabelText('2e fléchette, à lancer')).toBeOnTheScreen();
    saveGame.release();
    await waitFor(() => expect(screen.getByText('Volée · Bruno')).toBeOnTheScreen());
  });

  it('takes no more darts on the board once the visit is over', async () => {
    await openSheet(await startGame());
    await boardDart(20, 'triple');
    await boardDart(20, 'triple');

    expect(screen.getByText('Volée annulée : il reste 101')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'À côté' })).toBeDisabled();
  });
});

describe('Darts sheet for assistive technologies', () => {
  it('opens on the keypad while a screen reader runs, the board being touch only', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValueOnce(true);
    await openSheet(await startGame());

    await waitFor(() => expect(screen.getByRole('button', { name: '20' })).toBeOnTheScreen());
    expect(screen.queryByRole('button', { name: 'Cible' })).toBeNull();
  });

  it('says a dart came out before what is left', async () => {
    const said = heardAnnouncements();
    await openKeypad(await startGame());
    await keypadDart('Triple', '20');

    await userEvent.press(screen.getByRole('button', { name: 'Retirer' }));

    expect(said.at(-1)).toMatch(/^Fléchette retirée\. Reste 101, 3 fléchettes/);
  });

  it('labels the status with what stands now, the dart just in being only announced', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '20');

    const routes = fr.darts.checkoutsA11y(['Simple 1, Double 20', 'Simple 9, Double 16', 'Simple 17, Double 12']);
    expect(screen.getByLabelText(`${fr.darts.leftA11y(41, 2)}. ${routes}`)).toBeOnTheScreen();
  });

  it('enters a double or a treble from a number key’s actions, the ring left as it is', async () => {
    await openKeypad(await startGame());

    await fireEvent(screen.getByRole('button', { name: '20' }), 'accessibilityAction', { nativeEvent: { actionName: 'magicTap' } });
    expect(screen.getByLabelText('1re fléchette, à lancer')).toBeOnTheScreen();
    await fireEvent(screen.getByRole('button', { name: '20' }), 'accessibilityAction', { nativeEvent: { actionName: 'triple' } });

    expect(screen.getByLabelText('1re fléchette\u00a0: Triple 20, 60 points')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Simple' })).toBeChecked();
  });

  it.each([1.3, 1.353])('stacks the rings from Android’s 1.3 and iOS’s largest standard size (%s)', async (fontScale) => {
    atTextSizeOn390dp(fontScale);
    await openKeypad(await startGame());

    expect(screen.getByLabelText('Zone')).toHaveStyle({ flexDirection: 'column' });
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

  it('lays four numbers to a row and each bottom key on its own with the largest text, the darts one under another', async () => {
    atTextSizeOn390dp(3.571);
    await openKeypad(await startGame());

    const rowOf = (key: string) => screen.getByRole('button', { name: key }).parent;
    expect(rowOf('4')).toBe(rowOf('1'));
    expect(rowOf('5')).not.toBe(rowOf('1'));
    expect(rowOf('À côté')).not.toBe(rowOf('25'));
    expect(screen.getByLabelText('1re fléchette, à lancer').parent).toHaveStyle({ flexDirection: 'column' });
  });

  it('puts the buttons under the board one under another with large text', async () => {
    atTextSizeOn390dp(2);
    await openSheet(await startGame());

    expect(screen.getByRole('button', { name: 'À côté' }).parent).toHaveStyle({ flexDirection: 'column' });
  });

  it('names « Retirer » by its text on the board and the keypad, what it removes said as a hint', async () => {
    await openSheet(await startGame());
    expect(screen.getByRole('button', { name: 'Retirer' })).toHaveProp('accessibilityHint', fr.darts.undoHint);

    await userEvent.press(screen.getByRole('button', { name: 'Clavier' }));
    expect(screen.getByRole('button', { name: 'Retirer' })).toHaveProp('accessibilityHint', fr.darts.undoHint);
  });

  it('offers a number key’s other rings as actions, not the keypad’s own', async () => {
    await openKeypad(await startGame());
    await userEvent.press(screen.getByRole('radio', { name: 'Double' }));

    expect(screen.getByRole('button', { name: '20' }).props.accessibilityActions).toEqual([
      { name: 'single', label: 'Simple 20' },
      { name: 'triple', label: 'Triple 20' },
    ]);
  });

  it('puts each player’s score under their name with large text', async () => {
    atTextSizeOn390dp(1.353);
    await openKeypad(await startGame());

    const row = screen.getByLabelText('Bruno, reste 101');
    expect(within(row).getByText('101').parent).toBe(within(row).getByText('Bruno').parent);
  });

  it('says what the bull key enters after its name', async () => {
    await openKeypad(await startGame());

    expect(screen.getByRole('button', { name: '25' })).toHaveAccessibilityValue({ text: 'bull extérieur' });
    await userEvent.press(screen.getByRole('radio', { name: 'Double' }));
    expect(screen.getByRole('button', { name: 'Bull' })).toHaveAccessibilityValue({ text: '50' });
  });

  it('says the dart just in before what is left, and whose visit comes next', async () => {
    const said = heardAnnouncements();
    await openKeypad(await startGame());

    await keypadDart('Triple', '20');
    await userEvent.press(screen.getByRole('button', { name: 'Valider la volée' }));

    await waitFor(() => expect(said.at(-1)).toMatch(/^Volée · Bruno\. Reste 101, 3 fléchettes/));
    expect(said).toContain(
      `1re fléchette : Triple 20, 60 points. ${fr.darts.leftA11y(41, 2)}. ${fr.darts.checkoutsA11y(['Simple 1, Double 20', 'Simple 9, Double 16', 'Simple 17, Double 12'])}`
    );
  });

  it('waits for what VoiceOver is saying only as the visit closes, a dart within it cutting in', async () => {
    const queued: string[] = [];
    jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation((message) => queued.push(message));
    await openKeypad(await startGame());

    await keypadDart('Simple', '1');
    await keypadDart('Simple', '1');
    expect(queued).toEqual([]);
    await keypadDart('Simple', '1');

    expect(queued).toEqual([expect.stringMatching(/Reste 98\u00a0: valide la volée$/)]);
  });
});

describe('Darts sheet', () => {
  it('opens on the keypad when the game says so, the board still a tap away', async () => {
    await openSheet(await startGame({ input: 'keypad' }));

    expect(screen.getByRole('button', { name: '20' })).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Cible' }));
    expect(touchOnly('dartboard')).toBeOnTheScreen();
  });

  it('offers no way to finish when the game turns the help off', async () => {
    await openSheet(await startGame({ help: false }));
    await boardDart(20, 'triple');

    expect(screen.getByText('Reste 41 · 2 fléchettes')).toBeOnTheScreen();
    expect(screen.queryByText('1 · D20')).toBeNull();
  });

  it('offers no free entry, which would leave what is left out of step with the visits', async () => {
    await openSheet(await startGame());

    expect(screen.queryByRole('button', { name: fr.tarot.freeEntry })).toBeNull();
  });

  it('counts the visits only, not a round already entered freely', async () => {
    const game = await startGame();
    await testApp().services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 20])));
    await openKeypad(game);

    expect(screen.getByText('Volée · Alice')).toBeOnTheScreen();
    expect(screen.getByText('Reste 101 · 3 fléchettes')).toBeOnTheScreen();
  });

  it('says a game that is gone cannot be entered', async () => {
    setParams({ id: 'gone' });
    await renderApp(<DartsSheet />);

    expect(screen.getByText(fr.game.missing)).toBeOnTheScreen();
  });

  it('shows what each player scored last, under the name in regular weight on the keypad', async () => {
    await openSheet(await startGame());
    await boardDart(20, 'triple');
    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la volée' })));

    await waitFor(() => expect(screen.getByText('Alice 41 (60) · Bruno 101')).toBeOnTheScreen());
    expect(screen.getByLabelText(fr.darts.standingsA11y(['Alice, reste 41, dernière volée 60', 'Bruno, reste 101']))).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Clavier' }));
    expect(screen.getByLabelText('Alice, reste 41, dernière volée 60')).toBeOnTheScreen();
    expect(screen.getByText('dernière volée 60')).toHaveStyle({ fontFamily: classic.fonts.body });
    expect(screen.getByText('Au lancer')).toHaveStyle({ fontFamily: classic.fonts.bodyBold });
  });

  it('takes the last visit back into the darts entered, to correct it', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '20');
    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la volée' })));
    await waitFor(() => expect(screen.getByText('Volée · Bruno')).toBeOnTheScreen());

    await userEvent.press(screen.getByRole('button', { name: 'Corriger la volée · Alice' }));
    expect(screen.getByText('Ses fléchettes de la volée 1 reviennent dans la saisie, pour les corriger.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Corriger' }));

    await waitFor(() => expect(screen.getByText('Volée · Alice')).toBeOnTheScreen());
    expect(screen.getByLabelText('1re fléchette\u00a0: Triple 20, 60 points')).toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toEqual([]);
  });

  it('confirms the correction with a filled button, not a red one: the darts come back into the entry', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '20');
    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la volée' })));
    await waitFor(() => expect(screen.getByText('Volée · Bruno')).toBeOnTheScreen());

    await userEvent.press(screen.getByRole('button', { name: 'Corriger la volée · Alice' }));

    expect(screen.getByRole('button', { name: 'Corriger' })).toHaveStyle({ backgroundColor: classic.button.primary.bg });
    await userEvent.press(screen.getByRole('button', { name: 'Corriger' }));
  });

  it('offers no correction while darts of the next visit are in, which it would lose', async () => {
    await openKeypad(await startGame());
    await keypadDart('Triple', '20');
    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la volée' })));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Corriger la volée · Alice' })).toBeOnTheScreen());

    await keypadDart('Simple', '1');

    expect(screen.queryByRole('button', { name: 'Corriger la volée · Alice' })).toBeNull();
  });

  it('writes the dart to throw at 4.5:1 on its tint, where muted text falls short in Pixel', async () => {
    const pixel = required(
      themeList.find((theme) => theme.id === 'pixel'),
      'pixel theme'
    );
    const game = await startGame();
    setParams({ id: game.id });
    await renderInTheme('pixel', <DartsSheet />);

    expect(within(screen.getByLabelText('1re fléchette, à lancer')).getByText('fléchette')).toHaveStyle({ color: pixel.colors.text });
  });

  it('asks before leaving a visit taken back and not recorded again, then leaves once dropped', async () => {
    await openKeypad(await startGame());
    leaveScreen();
    expect(left).toHaveBeenCalledTimes(1);
    await takeBackTripleTwenty();

    await act(() => leaveScreen());
    expect(left).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Ses fléchettes n’ont pas été validées\u00a0: la volée sera perdue.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Abandonner' }));

    await waitFor(() => expect(left).toHaveBeenCalledTimes(2));
  });

  it('stays on a visit taken back, its darts kept, when leaving is declined', async () => {
    await openKeypad(await startGame());
    await takeBackTripleTwenty();
    await act(() => leaveScreen());

    await userEvent.press(within(modalOf(await screen.findByText(fr.darts.leaveTitle))).getByRole('button', { name: fr.confirm.cancel }));

    expect(left).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/1re fléchette.*Triple 20, 60 points/)).toBeOnTheScreen();
  });
});
