import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, within } from '@testing-library/react-native';
import YamsSheet from '@/features/round-entry/yams/screens/YamsSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameRound, YamsBox } from '@/domain/game/types';
import { YAMS_BOXES } from '@/domain/rulesets/yams/yams';
import { atTextSize } from '@/test/atTextSize';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { endConfirmation } from '@/test/endConfirmation';
import type { HostElement } from '@/test/hostElements';
import { hostChildren } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';

const BEN_CROSSED: readonly YamsBox[] = ['chance', 'yams', 'largeStraight', 'smallStraight', 'fullHouse'];

async function startGame(names: readonly string[], maxRounds = 13) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Yams',
    rules: { ...QUICK_RULES, maxRounds, calculator: 'yams' },
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return game;
}

/** A Yams game where Ana already filled `anaBoxes` over as many turns, and Ben crossed out `benBoxes` over the first of them. */
async function openSheet(anaBoxes: [YamsBox, number][] = [], maxRounds = 13, benBoxes: readonly YamsBox[] = BEN_CROSSED) {
  const game = await startGame(['Ana', 'Ben'], maxRounds);
  const [ana, ben] = seatIdsOf(game, 2);
  for (const [i, [box, points]] of anaBoxes.entries()) {
    const benBox = benBoxes[i];
    await testApp().services.games.submitRound(
      game.id,
      { [ana]: points, [ben]: 0 },
      { yams: { [ana]: { box, points }, ...(benBox === undefined ? {} : { [ben]: { box: benBox, points: 0 } }) } }
    );
  }
  await renderApp(<YamsSheet />);
  return { ana, ben };
}

const WHOLE_SHEET = YAMS_BOXES.map((box): [YamsBox, number] => [box, 0]);

/** French ties some words with non-breaking spaces. */
const plain = (message: string): string => message.replace(/\s/g, ' ');

pressOnFakeClock();

beforeEach(() => {
  jest.restoreAllMocks();
  resetApp();
  resetRouter();
});

afterEach(stopMeasuringViews);

const press = (name: string | RegExp) => userEvent.press(screen.getByRole('button', { name }));
const open = (who: string, box: string) => press(`${who}, ${box} : libre`);
const value = (points: number, box: string) => userEvent.press(screen.getByRole('radio', { name: `${points} points pour ${box}` }));
const tab = (who: string) => screen.getByRole('radio', { name: new RegExp(`^${who}, `) });
const saved = (): Promise<GameRound> => roundAddedBy(() => press('Valider le tour'));

async function enter(who: string, box: string, points: number) {
  await open(who, box);
  await value(points, box);
}

/** Ana takes Full, Ben takes Chance, and the whole sheet is shown. */
async function enterBoth() {
  await enter('Ana', 'Full', 25);
  await press('Suivant · Ben');
  await enter('Ben', 'Chance', 23);
  await press('Voir la feuille');
}

describe('Yams turn', () => {
  it('saves the box each player entered, one player after the other, once the whole sheet is seen', async () => {
    const { ana, ben } = await openSheet();

    await enterBoth();
    const round = await saved();

    expect(round.scores).toEqual({ [ana]: 25, [ben]: 23 });
    expect(round.yams).toEqual({ [ana]: { box: 'fullHouse', points: 25 }, [ben]: { box: 'chance', points: 23 } });
  });

  it('opens one box at a time and closes it once its value is picked', async () => {
    await openSheet();

    await open('Ana', 'Full');
    await open('Ana', 'Cinq');
    expect(screen.queryByLabelText('25 points pour Full')).toBeNull();
    for (const points of [5, 10, 15, 20, 25]) expect(screen.getByLabelText(`${points} points pour Cinq`)).toBeOnTheScreen();
    expect(screen.queryByLabelText('30 points pour Cinq')).toBeNull();
    await value(15, 'Cinq');

    expect(screen.queryByLabelText('15 points pour Cinq')).toBeNull();
    expect(screen.getByRole('button', { name: 'Ana, Cinq : 15 ce tour', selected: true })).toBeOnTheScreen();
  });

  it('comes back to a player who left a box without a value', async () => {
    await openSheet();
    await open('Ana', 'Full');

    await press('Suivant · Ben');
    await enter('Ben', 'Chance', 23);

    expect(screen.getByRole('button', { name: 'Suivant · Ana' })).toBeOnTheScreen();
    await press('Suivant · Ana');
    expect(screen.getByRole('button', { name: 'Ana, Full : libre' })).toBeOnTheScreen();
  });

  it('shows the bonus or a dash on the whole sheet, and says what is left', async () => {
    await openSheet(
      [
        ['sixes', 30],
        ['fives', 25],
        ['fours', 16],
      ],
      13,
      ['ones', 'twos', 'threes']
    );

    await enterBoth();

    expect(screen.getByText('35')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Ben, Bonus \(63\)\s: reste.63$/)).toHaveTextContent('–');
  });

  it('names the player and the row of each sum, and lists both sections among the headings', async () => {
    await openSheet();

    await enterBoth();

    for (const name of [/^Ana, Sous-total\s: 0$/, /^Ana, Total\s: 25$/, /^Ben, Total\s: 23$/]) {
      expect(screen.getByLabelText(name)).toBeOnTheScreen();
    }
    for (const name of ['Partie haute', 'Partie basse']) expect(screen.getByRole('header', { name })).toBeOnTheScreen();
  });

  it('asks before the last turn, naming the winner, and ends the game once confirmed', async () => {
    await openSheet([], 1);
    await enterBoth();
    await press('Valider le tour');

    expect((await endConfirmation()).getByText('Ana gagne avec 25.')).toBeOnTheScreen();
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(testApp().store.getState().games[0]?.status).toBe('finished');
  });

  it('adds the 35 bonus when the upper section reaches 63, and says so', async () => {
    const said: string[] = [];
    jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation((message) => said.push(message));
    await openSheet([
      ['sixes', 24],
      ['fives', 20],
      ['fours', 12],
    ]);
    expect(screen.getByRole('button', { name: 'Ana, Six : 24, déjà écrit' })).toBeDisabled();

    await enter('Ana', 'Trois', 9);

    expect(screen.getByText('+35 : la partie haute atteint 63.')).toBeOnTheScreen();
    expect(said.map(plain)).toContain('9 points pour Trois. +35 : la partie haute atteint 63.');
    expect(screen.getByLabelText('Ana\u00A0: 100')).toBeOnTheScreen();
  });

  it('crosses a box out, and takes the cross back', async () => {
    await openSheet();
    await open('Ana', 'Chance');
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Rayer la case' }));

    await press('Ana, Chance : rayé ce tour');
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Ne plus rayer' }));

    expect(screen.getByRole('button', { name: 'Ana, Chance : libre', selected: false })).toBeOnTheScreen();
  });

  it('sends a screen reader back to the box’s line once it is written, its values gone', async () => {
    // React Native's Jest preset already replaces it with a mock, whose calls pile up from one test to the next.
    const focus = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);
    await openSheet();
    await open('Ana', 'Cinq');
    focus.mockClear();

    await value(15, 'Cinq');
    await act(() => jest.advanceTimersByTimeAsync(100));

    expect(focus.mock.calls.map(([element, event]) => [element, event])).toMatchObject([
      [{ props: { accessibilityLabel: expect.stringMatching(/^Ana, Cinq\s: 15 ce tour$/) } }, 'focus'],
    ]);
  });

  it('shows the player whose tab is pressed', async () => {
    await openSheet();

    await userEvent.press(tab('Ben'));

    expect(tab('Ben')).toBeChecked();
    expect(tab('Ana')).not.toBeChecked();
    expect(screen.getByRole('header', { name: 'Ben' })).toBeOnTheScreen();
  });

  it('lists the players in a menu at the largest text size', async () => {
    atTextSize(2);
    await openSheet();

    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.getByRole('button', { name: /^Joueur à saisir/ })).toBeOnTheScreen();
  });

  it('tells a box’s rule only once it is opened at the largest text size', async () => {
    atTextSize(2);
    await openSheet();
    expect(screen.queryByText('3 + 2 identiques : 25')).toBeNull();

    await open('Ana', 'Full');
    expect(screen.getByText('3 + 2 identiques : 25')).toBeOnTheScreen();
  });

  it('keeps the players’ names in sight over the rows, written once', async () => {
    await openSheet();

    await enterBoth();

    const pins = (el: HostElement): boolean => Array.isArray(el.props.stickyHeaderIndices) && el.props.stickyHeaderIndices.length > 0;
    const scroller = required(screen.container.queryAll(pins)[0], 'the sheet pins a child');
    const content = required(hostChildren(scroller)[0], 'the sheet has content');
    const pinned = required(hostChildren(content)[scroller.props.stickyHeaderIndices[0]], 'the pinned child');
    expect(within(pinned).getByText('Ana')).toBeOnTheScreen();
    expect(within(pinned).queryByText('Partie haute')).toBeNull();
    expect(screen.getAllByText('Ana', { includeHiddenElements: true })).toHaveLength(1);
  });

  it('writes no rule on the whole sheet at the largest text size', async () => {
    atTextSize(2);
    await openSheet();

    await enterBoth();

    expect(screen.getByText('Full')).toBeOnTheScreen();
    expect(screen.queryByText('3 + 2 identiques : 25')).toBeNull();
  });

  it('writes short row names on the whole sheet at the largest text, and reads the full ones', async () => {
    atTextSize(2);
    await openSheet();

    await enterBoth();

    expect(screen.getByLabelText('Petite suite')).toHaveTextContent('Pte suite');
    expect(screen.getByLabelText('Bonus (63)')).toHaveTextContent('Bonus');
    expect(screen.getByRole('button', { name: 'Ana, Petite suite : libre' })).toBeOnTheScreen();
  });

  it('names a player by their avatar at the largest text, until another touch', async () => {
    atTextSize(2);
    measureViewsAt({ x: 150, y: 200, width: 48, height: 48 });
    await openSheet();
    await enterBoth();
    const name = () => screen.queryByText('Ana', { includeHiddenElements: true });
    expect(name()).toBeNull();

    await press('Ana');
    await act(() => jest.advanceTimersByTimeAsync(10_000));
    expect(name()).not.toBeNull();

    await userEvent.press(screen.getByText('Ana', { includeHiddenElements: true }));
    expect(name()).toBeNull();
    expect(screen.getByText('Full')).toBeOnTheScreen();
  });

  it('gives a screen reader the names as headings, with nothing to open', async () => {
    atTextSize(2);
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
    await openSheet();

    await enterBoth();

    expect(screen.getByRole('header', { name: 'Ana' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Ana' })).toBeNull();
  });

  it('goes from the whole sheet back to a player by the box pressed there', async () => {
    const { ana } = await openSheet();
    await enterBoth();

    await open('Ana', 'Chance');
    expect(tab('Ana')).toBeChecked();
    await value(20, 'Chance');
    await press('Voir la feuille');

    expect(screen.getByRole('button', { name: 'Ana, Full : libre' })).toBeOnTheScreen();
    expect((await saved()).scores[ana]).toBe(20);
  });

  it('closes the tab of a player whose sheet is full, and starts on the next one', async () => {
    await openSheet(WHOLE_SHEET, 14);

    expect(screen.getByRole('radio', { name: 'Ana, 0 point, Feuille complète.' })).toBeDisabled();
    expect(tab('Ben')).toBeChecked();
    await press('Voir la feuille');
    expect(screen.getByRole('button', { name: 'Valider le tour (0 / 1)' })).toBeDisabled();
  });

  it('shows the whole sheet with nothing to save once every sheet is full', async () => {
    await openSheet(WHOLE_SHEET, 14, YAMS_BOXES);

    expect(screen.getByRole('button', { name: 'Valider le tour (0 / 0)' })).toBeDisabled();
    expect(screen.queryByText('Touche une case pour revenir à son joueur.')).toBeNull();
  });

  it('offers no free entry, which would save a turn without its boxes', async () => {
    await openSheet();

    expect(screen.queryByText('Saisir les scores à la main')).toBeNull();
  });

  it.each([
    { players: ['Ana', 'Ben', 'Cléo', 'Dan'], isScrolled: false, outcome: 'fits the screen' },
    { players: ['Ana', 'Ben', 'Cléo', 'Dan', 'Eve'], isScrolled: true, outcome: 'scrolls sideways' },
  ])('has a whole sheet of $players.length columns that $outcome, every box in reach', async ({ players, isScrolled }) => {
    await startGame(players);
    await renderApp(<YamsSheet />);
    for (const [i, who] of players.slice(0, -1).entries()) {
      await enter(who, 'Full', 25);
      await press(`Suivant · ${players[i + 1]}`);
    }
    await press('Voir la feuille');

    // No role names a scroll view: the host component is its only trace.
    const inSidewaysScroll = (node: { type: unknown; props: { horizontal?: boolean }; parent: unknown } | null): boolean =>
      node !== null && ((node.type === 'RCTScrollView' && node.props.horizontal === true) || inSidewaysScroll(node.parent as typeof node));
    expect(screen.getAllByRole('button', { name: /^.+, .+ : (libre|25 ce tour)$/ })).toHaveLength(players.length * YAMS_BOXES.length);
    expect(inSidewaysScroll(screen.getByRole('button', { name: 'Ana, Chance : libre' }))).toBe(isScrolled);
  });
});
