import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, renderHook, screen, userEvent } from '@testing-library/react-native';
import type { TextInputProps } from 'react-native';
import { Platform, TextInput } from 'react-native';
import FinalScoreSheet from '@/features/round-entry/screens/FinalScoreSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, SheetLine } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { hideKeyboard, showKeyboard } from '@/test/keyboard';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp, TestProviders } from '@/test/render';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';
import { useLineSheetScreen } from '@/features/round-entry/lines/hooks/useLineSheetScreen';
import { resetRouter, setParams } from '@/test/router';
import { required } from '@/test/required';
import { resetApp, testApp } from '@/test/testApp';

const LINES: readonly SheetLine[] = [{ id: 'trees' }, { id: 'custom-1', name: 'Bonus' }, { id: 'penalties', subtracts: true }];
const PENALTIES = fr.sheetLines.penalties;

const started = (): Promise<Game> =>
  testApp().services.games.start({
    templateId: null,
    name: 'Forêt',
    rules: { ...QUICK_RULES, finalScoring: true, allowNegative: true, sheetLines: LINES },
    participants: [
      { guestName: 'Alice', color: 0 },
      { guestName: 'Bruno', color: 1 },
    ],
  });

const gameNow = (id: string): Game =>
  required(
    testApp()
      .store.getState()
      .games.find((g) => g.id === id),
    'the game'
  );

async function open(game: Game, params: Record<string, string> = {}) {
  setParams({ id: game.id, ...params });
  return renderApp(<FinalScoreSheet />);
}

const box = (line: string, who: string) => screen.getByLabelText(fr.finalScore.boxA11y(line, who));
const type = (line: string, who: string, value: string) => fireEvent.changeText(box(line, who), value);
const press = (name: string) => userEvent.press(screen.getByRole('button', { name }));
const toSeat = (who: string) => press(fr.finalScore.nextSeat(who));
const tab = (who: string, total: string) => screen.getByRole('radio', { name: fr.common.labelled(who, total) });

/** Whether `element` scrolls away with the form. */
function isScrolled(element: ReturnType<typeof box>): boolean {
  for (let node = element.parent; node; node = node.parent) if (node.type === 'RCTScrollView') return true;
  return false;
}

/** The labels of the fields the return key focused, in order. */
const focused = () =>
  jest.mocked(TextInput.prototype.focus).mock.contexts.map((input: unknown) => (input as { props: TextInputProps }).props.accessibilityLabel);

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(async () => {
  await hideKeyboard();
  jest.restoreAllMocks();
});

describe('the end-of-game sheet by lines', () => {
  it('adds up each seat line by line and ends the game with what was typed', async () => {
    const game = await started();
    await open(game);
    await type(fr.sheetLines.trees, 'Alice', '12');
    await type('Bonus', 'Alice', '3');
    await type(PENALTIES, 'Alice', '5');
    await toSeat('Bruno');
    await type(fr.sheetLines.trees, 'Bruno', '8');
    expect(screen.getByText(fr.finalScore.wins('Alice', '10'))).toBeOnTheScreen();

    await press(fr.finalScore.validate);

    const [a, b] = game.participants.map((p) => p.id);
    expect(gameNow(game.id).rounds).toEqual([
      {
        index: 1,
        scores: { [`${a}`]: 10, [`${b}`]: 8 },
        sheet: { [`${a}`]: { trees: 12, 'custom-1': 3, penalties: 5 }, [`${b}`]: { trees: 8, 'custom-1': 0, penalties: 0 } },
      },
    ]);
    expect(gameNow(game.id).status).toBe('finished');
    expect(testApp().storage.get(`sheet:${game.id}`)).toBeNull();
  });

  it('shows 0 in the boxes left blank once the button goes on to the next seat, not when a tab is touched', async () => {
    await open(await started());
    await type(fr.sheetLines.trees, 'Alice', '12');
    await userEvent.press(tab('Bruno', fr.finalScore.toEnter));
    await userEvent.press(tab('Alice', '12'));
    expect(box('Bonus', 'Alice')).toHaveProp('value', '');

    await toSeat('Bruno');
    await userEvent.press(tab('Alice', '12'));

    expect(box('Bonus', 'Alice')).toHaveProp('value', '0');
  });

  it('leaves a seat passed over with nothing typed to enter', async () => {
    await open(await started());
    await toSeat('Bruno');

    expect(tab('Alice', fr.finalScore.toEnter)).toBeOnTheScreen();
  });

  it('shows no total for a seat until a box of theirs is filled', async () => {
    await open(await started());

    expect(screen.queryByText(fr.finalScore.toEnter)).not.toBeOnTheScreen();
    expect(screen.getByLabelText(fr.common.labelled(fr.finalScore.total, '–'))).toBeOnTheScreen();

    await type(fr.sheetLines.trees, 'Alice', '12');

    expect(tab('Alice', '12')).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.common.labelled(fr.finalScore.total, '12'))).toBeOnTheScreen();
  });

  it('lets the seats’ tabs scroll with the form', async () => {
    await open(await started());

    expect(isScrolled(screen.getByLabelText(fr.finalScore.pickSeat))).toBe(true);
  });

  it('picks the seat from a list under the largest text, where the tabs do not fit', async () => {
    atLargestText();
    await open(await started());
    await type(fr.sheetLines.trees, 'Alice', '12');
    expect(screen.queryByRole('radio')).not.toBeOnTheScreen();
    // The list scrolls away: the total says again whose sheet it is.
    expect(screen.getByLabelText(fr.common.labelled(fr.finalScore.seatTotalLabel('Alice'), '12'))).toBeOnTheScreen();

    await press(fr.common.labelled(fr.finalScore.pickSeat, fr.finalScore.seatTotal('Alice', '12')));
    await press('Bruno');

    expect(box(fr.sheetLines.trees, 'Bruno')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.common.labelled(fr.finalScore.pickSeat, 'Bruno') })).toBeOnTheScreen();
  });

  it('takes its button away while the keyboard is up, the return key leading on', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await open(await started());

    await showKeyboard();
    expect(screen.queryByRole('button', { name: fr.finalScore.nextSeat('Bruno') })).not.toBeOnTheScreen();

    await hideKeyboard();
    expect(screen.getByRole('button', { name: fr.finalScore.nextSeat('Bruno') })).toBeOnTheScreen();
  });

  it('shows one seat’s boxes, and each seat’s total on its tab', async () => {
    await open(await started());
    await type(fr.sheetLines.trees, 'Alice', '12');

    expect(tab('Alice', '12')).toBeChecked();
    expect(tab('Bruno', fr.finalScore.toEnter)).not.toBeChecked();
    expect(screen.queryByLabelText(fr.finalScore.boxA11y(fr.sheetLines.trees, 'Bruno'))).not.toBeOnTheScreen();

    await userEvent.press(tab('Bruno', fr.finalScore.toEnter));

    expect(box(fr.sheetLines.trees, 'Bruno')).toBeOnTheScreen();
  });

  it('moves down the seat’s lines with the return key, the last one closing the keyboard', async () => {
    await open(await started());
    jest.mocked(TextInput.prototype.focus).mockClear();

    await fireEvent(box(fr.sheetLines.trees, 'Alice'), 'submitEditing');
    await fireEvent(box('Bonus', 'Alice'), 'submitEditing');

    expect(focused()).toEqual([fr.finalScore.boxA11y('Bonus', 'Alice'), fr.finalScore.boxA11y(PENALTIES, 'Alice')]);
    expect(box(PENALTIES, 'Alice')).toHaveProp('returnKeyType', 'done');
  });

  it('keeps what was typed when closed, and reopens on the first seat left to enter', async () => {
    const game = await started();
    const sheet = await open(game);
    await type(fr.sheetLines.trees, 'Alice', '12');
    await sheet.unmount();

    await open(game);

    expect(tab('Alice', '12')).not.toBeChecked();
    expect(tab('Bruno', fr.finalScore.toEnter)).toBeChecked();
  });

  it('saves the box filled just before the main button, though the sheet is not drawn again in between', async () => {
    const game = await started();
    const [alice, bruno] = seatIdsOf(game, 2);
    setParams({ id: game.id });
    const { result } = await renderHook(() => useLineSheetScreen(game), { wrapper: TestProviders });
    await act(() => shown(result.current).type(alice, 'trees', '12'));
    await act(() => shown(result.current).type(bruno, 'trees', '8'));
    const { type: typeBox, validate } = shown(result.current);

    await act(async () => {
      typeBox(bruno, 'custom-1', '3');
      validate();
    });

    expect(gameNow(game.id).rounds[0]?.scores).toEqual({ [alice]: 12, [bruno]: 11 });
  });

  it('names a refused box by its line and seat, and saves nothing', async () => {
    const game = await started();
    await open(game);
    await type(fr.sheetLines.trees, 'Alice', '12');
    await toSeat('Bruno');
    await type(PENALTIES, 'Bruno', '-4');

    expect(screen.getByText(fr.common.labelled(fr.finalScore.boxA11y(PENALTIES, 'Bruno'), fr.errors.negative))).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.finalScore.validate })).toBeDisabled();
  });

  it('reopens a saved sheet on its values and scores the round again', async () => {
    const game = await started();
    const [a, b] = game.participants.map((p) => p.id);
    await testApp().services.games.submitSheet(game.id, { [`${a}`]: { trees: 12 }, [`${b}`]: { trees: 8 } });
    await open(game, { edit: '1' });
    await userEvent.press(tab('Bruno', '8'));
    expect(box(fr.sheetLines.trees, 'Bruno')).toHaveProp('value', '8');

    await type(fr.sheetLines.trees, 'Bruno', '20');
    await press(fr.finalScore.saveEdit);

    expect(gameNow(game.id).rounds[0]?.scores).toEqual({ [`${a}`]: 12, [`${b}`]: 20 });
    expect(gameNow(game.id).rounds).toHaveLength(1);
  });
});
