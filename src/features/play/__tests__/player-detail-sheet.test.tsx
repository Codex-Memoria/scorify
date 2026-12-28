import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import type { TestInstance } from 'test-renderer';
import EndScreen from '@/features/play/screens/EndScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { playFinishOrder } from '@/test/finishOrderGame';
import { modalOf, requestCloseOf, showOf } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { layOutSheet, swipeSheetDown } from '@/test/sheetSwipe';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { bySeat, seatIdsOf } from '@/test/seats';
import { SHEET_GRABBER_TEST_ID } from '@/ui/layout/SheetGrabber';

/** Ana, a saved player, then Ben and Cléo as guests, over two rounds; the game ends by hand. */
async function finishedGame(): Promise<void> {
  const { services } = testApp();
  const ana = await services.players.save({ name: 'Ana', avatar: 'superhero' });
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: [{ playerId: ana.id, color: 0 }, ...['Ben', 'Cléo'].map((guestName, i) => ({ guestName, color: i + 1 }))],
  });
  const [anaSeat, ben, cleo] = seatIdsOf(game, 3);
  await services.games.submitRound(game.id, { [anaSeat]: 30, [ben]: 20, [cleo]: 10 });
  await services.games.submitRound(game.id, { [anaSeat]: 0, [ben]: 25, [cleo]: 10 });
  await services.games.finish(game.id);
  setParams({ id: game.id });
}

/** The game of `finishedGame`, where Ben, its winner, holds the title of five games in a row ahead of Cléo. */
async function gameWithNemesis(): Promise<void> {
  await finishedGame();
  const { store } = testApp();
  const { players, templates, games } = store.getState();
  const titled = games.map((game) => {
    const [, ben, cleo] = seatIdsOf(game, 3);
    return game.status === 'finished' ? { ...game, titles: bySeat({ [ben]: { id: 'nemesis' as const, value: 5, rival: cleo } }) } : game;
  });
  store.getState().hydrate({ players, templates, games: titled });
}

/** Three guests who stopped before the first round: every seat ranks first. */
async function gameWithoutRounds(): Promise<void> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  await services.games.finish(game.id);
  setParams({ id: game.id });
}

/** Whether a scrolling view stands between `element` and `boundary`, the sheet's panel. */
function isInsideScrollViewOf(boundary: TestInstance, element: TestInstance): boolean {
  for (let node = element.parent; node && node !== boundary; node = node.parent) {
    if (node.type === 'RCTScrollView') return true;
  }
  return false;
}

/** Renders the end screen and touches the ranking line whose accessible name matches `name`. */
async function openDetail(name: RegExp): Promise<void> {
  await renderApp(<EndScreen />);
  await userEvent.press(screen.getByRole('button', { name }));
}

/** The sheet's panel: what a screen reader is kept inside, and what the system's Back button closes. */
const panel = (): ReturnType<typeof modalOf> => modalOf(screen.getByRole('button', { name: fr.common.close }));

// React Native's Jest preset already replaces it with a mock, whose calls pile up from one test to the next.
const focus = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

beforeEach(() => {
  resetApp();
  resetRouter();
  atLargestText();
  focus.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('player detail sheet', () => {
  it('opens from a line with the player as its title and a Fermer at the right of the header, and no OK', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    expect(screen.getByRole('header', { name: 'Cléo' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.common.close })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.common.ok })).not.toBeOnTheScreen();
  });

  it('tells the place and the total, named as the score, then the six lines of the game, each read as one element', async () => {
    await finishedGame();
    await openDetail(/^2e : Ana/);

    const sheet = within(panel());
    expect(sheet.getByText('2e. Score 30')).toBeOnTheScreen();
    expect(sheet.getByRole('header', { name: fr.end.detail.section })).toBeOnTheScreen();
    const { detail } = fr.end;
    const figures: readonly (readonly [label: string, value: string])[] = [
      [fr.roundWords.round.inLead, '1 sur 2'],
      [detail.bestScore, '30'],
      [detail.worstScore, '0'],
      [detail.averageScore, '15'],
      [detail.longestStreak, '1 tour'],
      [detail.gapToFirst, '15'],
    ];
    const missing = figures.filter(([label, value]) => sheet.queryByLabelText(fr.common.labelled(label, value)) === null);
    expect(missing).toEqual([]);
  });

  it('tells a finish order’s place and points, and draws no section of figures: none measures its one round', async () => {
    const game = await playFinishOrder(['Ana', 'Ben', 'Cléo']);
    setParams({ id: game.id });
    await openDetail(/^2e : Ben/);

    const sheet = within(panel());
    expect(sheet.getByText('2e. Score 1')).toBeOnTheScreen();
    expect(sheet.queryByRole('header', { name: fr.end.detail.section })).not.toBeOnTheScreen();
    for (const label of [
      fr.end.detail.gapToFirst,
      fr.roundWords.round.inLead,
      fr.end.detail.bestScore,
      fr.end.detail.worstScore,
      fr.end.detail.averageScore,
      fr.end.detail.longestStreak,
    ])
      expect(sheet.queryByText(label)).not.toBeOnTheScreen();
  });

  it('tells a title won over a rival with the rival’s name', async () => {
    await gameWithNemesis();
    await openDetail(/^1er : Ben/);

    expect(within(panel()).getByText('Ben devance Cléo pour la 5e fois de suite.')).toBeOnTheScreen();
  });

  it('sets the rarity apart from the title’s name, in its own pill, and reads them as one', async () => {
    await gameWithNemesis();
    await openDetail(/^1er : Ben/);

    const sheet = within(panel());
    expect(sheet.getByText(fr.titles.names.nemesis)).toBeOnTheScreen();
    expect(sheet.getByText(fr.titles.rarity.common)).toBeOnTheScreen();
    expect(sheet.getByLabelText(`${fr.titles.names.nemesis}, ${fr.titles.rarity.common}`)).toBeOnTheScreen();
  });

  it('rounds the average to the nearest point and tells a leader’s gap as 0', async () => {
    await finishedGame();
    await openDetail(/^1er : Ben/);

    const sheet = within(panel());
    expect(sheet.getByLabelText(fr.common.labelled(fr.end.detail.averageScore, '23'))).toBeOnTheScreen();
    expect(sheet.getByLabelText(fr.common.labelled(fr.end.detail.gapToFirst, '0'))).toBeOnTheScreen();
  });

  it('closes by Fermer', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));

    expect(screen.queryByRole('header', { name: 'Cléo' })).not.toBeOnTheScreen();
  });

  it('closes when the backdrop is touched', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    await userEvent.press(panel().parent ?? panel());

    expect(screen.queryByRole('header', { name: 'Cléo' })).not.toBeOnTheScreen();
  });

  it('closes on the Android Back button', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    await act(async () => requestCloseOf(panel())());

    expect(screen.queryByRole('header', { name: 'Cléo' })).not.toBeOnTheScreen();
  });

  it('closes on the screen reader’s escape gesture', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    await fireEvent(panel(), 'accessibilityEscape');

    expect(screen.queryByRole('header', { name: 'Cléo' })).not.toBeOnTheScreen();
  });

  it('shows the handle, which a screen reader does not read', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).toBeOnTheScreen();
    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).not.toHaveProp('accessible', true);
  });

  it('closes when swiped down past a quarter of its height, as Fermer does', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);
    await layOutSheet(panel());

    await swipeSheetDown(150);

    expect(screen.queryByRole('header', { name: 'Cléo' })).not.toBeOnTheScreen();
  });

  it('stays open when it is only nudged', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);
    await layOutSheet(panel());

    await swipeSheetDown(30, 100);

    expect(screen.getByRole('header', { name: 'Cléo' })).toBeOnTheScreen();
  });

  it('asks the screen reader to land on the player’s name once the sheet is shown', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    await act(async () => showOf(panel())());

    expect(focus).toHaveBeenCalledTimes(1);
    expect(focus.mock.calls[0]?.[0]).toHaveProperty('props.children', 'Cléo');
    expect(focus.mock.calls[0]?.[1]).toBe('focus');
  });

  it('keeps the way to save a guest out of the scrolling lines, so it stays in view at the largest text', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    const register = screen.getByRole('button', { name: fr.end.registerWinner('Cléo') });
    const bestScore = screen.getByLabelText(fr.common.labelled(fr.end.detail.bestScore, '10'));
    expect([register, bestScore].map((element) => isInsideScrollViewOf(panel(), element))).toEqual([false, true]);
  });

  it('tells a game without rounds by its place and total alone, with no figures', async () => {
    await gameWithoutRounds();
    await openDetail(/^1er : Ana/);

    expect(screen.getByRole('header', { name: 'Ana' })).toBeOnTheScreen();
    expect(within(panel()).getByText('1er. Score 0')).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: fr.end.detail.section })).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.common.close })).toBeOnTheScreen();
  });

  it('is the same sheet for a saved player and for a guest, a guest’s one offering to save them', async () => {
    await finishedGame();
    await renderApp(<EndScreen />);

    await userEvent.press(screen.getByRole('button', { name: /^2e : Ana/ }));
    expect(screen.queryByRole('button', { name: fr.end.registerWinner('Ana') })).not.toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));
    await userEvent.press(screen.getByRole('button', { name: /^3e : Cléo/ }));

    expect(screen.getByRole('button', { name: fr.common.close })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.end.registerWinner('Cléo') })).toBeOnTheScreen();
  });

  it('saves a guest from the sheet and closes it', async () => {
    await finishedGame();
    await openDetail(/^3e : Cléo/);

    await userEvent.press(screen.getByRole('button', { name: fr.end.registerWinner('Cléo') }));

    await waitFor(() => expect(screen.queryByRole('header', { name: 'Cléo' })).not.toBeOnTheScreen());
    await waitFor(() =>
      expect(
        testApp()
          .store.getState()
          .players.map((p) => p.name)
      ).toEqual(['Ana', 'Cléo'])
    );
  });
});
