import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import EndScreen from '@/features/play/screens/EndScreen';
import type { TitleId } from '@/domain/awards/titleCatalog';
import type { GameId } from '@/domain/game/ids';
import type { NewSeat, Player } from '@/domain/game/types';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { modalOf } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';

type Seat = 'first' | 'second' | 'third';

const NEW = fr.end.detail.newTitle;
const SEATS: readonly Seat[] = ['first', 'second', 'third'];
const DAY_MS = 86_400_000;

/** Plays a game of `seats`, the first winning, ending at `endedAtMs`, and gives `titles` to its seats. */
async function playGame(seats: readonly NewSeat[], endedAtMs: number, titles: Partial<Record<Seat, TitleId>>): Promise<GameId> {
  const { services, store, clock } = testApp();
  clock.nowMs = endedAtMs;
  const game = await services.games.start({ templateId: null, name: 'Skyjo', rules: QUICK_RULES, participants: seats });
  const ids = seatIdsOf(game, 3);
  await services.games.submitRound(game.id, { [ids[0]]: 30, [ids[1]]: 20, [ids[2]]: 10 });
  await services.games.finish(game.id);
  const given = Object.fromEntries(SEATS.flatMap((seat, i) => (titles[seat] === undefined ? [] : [[ids[i], { id: titles[seat] }]])));
  const { players, templates, games } = store.getState();
  store.getState().hydrate({
    players,
    templates,
    games: games.map((g) => (g.id === game.id && g.status === 'finished' ? { ...g, titles: given } : g)),
  });
  return game.id;
}

/** Ana, a saved player, then two guests. */
const tableOf = (ana: Player): NewSeat[] => [
  { playerId: ana.id, color: 0 },
  { guestName: 'Ben', color: 1 },
  { guestName: 'Cléo', color: 2 },
];

/** A team of Ana and a guest, then two guests. */
const teamTableOf = (ana: Player): NewSeat[] => [
  { teamName: 'Nous', members: [{ playerId: ana.id }, { guestName: 'Dan' }], color: 0 },
  { guestName: 'Ben', color: 1 },
  { guestName: 'Cléo', color: 2 },
];

const savedAna = (): Promise<Player> => testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });

/** Renders the end screen of `id` and opens the sheet of the line whose name matches `name`. */
async function openSheet(id: GameId, name: RegExp): Promise<void> {
  setParams({ id });
  await renderApp(<EndScreen />);
  await userEvent.press(screen.getByRole('button', { name }));
}

const sheet = (): ReturnType<typeof within> => within(modalOf(screen.getByRole('button', { name: fr.common.close })));

beforeEach(() => {
  resetApp();
  resetRouter();
  atLargestText();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('new title badge in the player detail sheet', () => {
  it('marks the title again for a different title than the earlier one', async () => {
    const ana = await savedAna();
    await playGame(tableOf(ana), DAY_MS, { first: 'champion' });
    const id = await playGame(tableOf(ana), 2 * DAY_MS, { first: 'comeback' });
    await openSheet(id, /^1er : Ana/);

    expect(sheet().getByText(NEW)).toBeOnTheScreen();
  });

  it('counts a title received as a member of a team as received', async () => {
    const ana = await savedAna();
    await playGame(teamTableOf(ana), DAY_MS, { first: 'champion' });
    const id = await playGame(tableOf(ana), 2 * DAY_MS, { first: 'champion' });
    await openSheet(id, /^1er : Ana/);

    expect(sheet().getByText(fr.titles.names.champion, { exact: false })).toBeOnTheScreen();
    expect(screen.queryByText(NEW)).not.toBeOnTheScreen();
  });
});
