import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, waitFor, within } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import EndScreen from '@/features/play/screens/EndScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { modalOf } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { bySeat, seatIdsOf } from '@/test/seats';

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
  it('sets the rarity apart from the title’s name, in its own pill, and reads them as one', async () => {
    await gameWithNemesis();
    await openDetail(/^1er : Ben/);

    const sheet = within(panel());
    expect(sheet.getByText(fr.titles.names.nemesis)).toBeOnTheScreen();
    expect(sheet.getByText(fr.titles.rarity.common)).toBeOnTheScreen();
    expect(sheet.getByLabelText(`${fr.titles.names.nemesis}, ${fr.titles.rarity.common}`)).toBeOnTheScreen();
  });

  it('tells a game without rounds by its place and total alone, with no figures', async () => {
    await gameWithoutRounds();
    await openDetail(/^1er : Ana/);

    expect(screen.getByRole('header', { name: 'Ana' })).toBeOnTheScreen();
    expect(within(panel()).getByText('1er. Score 0')).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: fr.end.detail.section })).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.common.close })).toBeOnTheScreen();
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
