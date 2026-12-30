import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import { Platform } from 'react-native';
import FinalScoreSheet from '@/features/round-entry/screens/FinalScoreSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, SheetLine } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { hideKeyboard, showKeyboard } from '@/test/keyboard';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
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
