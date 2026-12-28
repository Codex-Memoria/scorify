import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import EndScreen from '@/features/play/screens/EndScreen';
import { TitleShowcase } from '@/features/players/components/TitleShowcase';
import type { TitleId } from '@/domain/awards/titleCatalog';
import { titleCollection } from '@/domain/awards/titleCollection';
import type { GameId } from '@/domain/game/ids';
import type { NewSeat, Player } from '@/domain/game/types';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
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
  it('marks a title the player receives for the first time, read with the title', async () => {
    const ana = await savedAna();
    const id = await playGame(tableOf(ana), DAY_MS, { first: 'champion' });
    await openSheet(id, /^1er : Ana/);

    expect(sheet().getByText(NEW)).toBeOnTheScreen();
    expect(sheet().getByLabelText(`${fr.titles.names.champion}, ${fr.titles.rarity.common}, ${NEW}`)).toBeOnTheScreen();
  });

  it('does not mark a title the player received in an earlier game', async () => {
    const ana = await savedAna();
    await playGame(tableOf(ana), DAY_MS, { first: 'champion' });
    const id = await playGame(tableOf(ana), 2 * DAY_MS, { first: 'champion' });
    await openSheet(id, /^1er : Ana/);

    expect(sheet().getByText(fr.titles.names.champion, { exact: false })).toBeOnTheScreen();
    expect(screen.queryByText(NEW)).not.toBeOnTheScreen();
  });

  it('marks the title again for a different title than the earlier one', async () => {
    const ana = await savedAna();
    await playGame(tableOf(ana), DAY_MS, { first: 'champion' });
    const id = await playGame(tableOf(ana), 2 * DAY_MS, { first: 'comeback' });
    await openSheet(id, /^1er : Ana/);

    expect(sheet().getByText(NEW)).toBeOnTheScreen();
  });

  it('ignores a game that ended after this one', async () => {
    const ana = await savedAna();
    const earlier = await playGame(tableOf(ana), DAY_MS, { first: 'champion' });
    await playGame(tableOf(ana), 2 * DAY_MS, { first: 'champion' });
    await openSheet(earlier, /^1er : Ana/);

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

  it('never marks a guest, who has no history', async () => {
    const ana = await savedAna();
    const id = await playGame(tableOf(ana), DAY_MS, { first: 'comeback', second: 'champion' });
    await openSheet(id, /^2e : Ben/);

    expect(sheet().getByText(fr.titles.names.champion, { exact: false })).toBeOnTheScreen();
    expect(screen.queryByText(NEW)).not.toBeOnTheScreen();
  });

  it('never marks a team, which has no single player', async () => {
    const ana = await savedAna();
    const id = await playGame(teamTableOf(ana), DAY_MS, { first: 'champion' });
    await openSheet(id, /^1er : Nous/);

    expect(sheet().getByText(fr.titles.names.champion, { exact: false })).toBeOnTheScreen();
    expect(screen.queryByText(NEW)).not.toBeOnTheScreen();
  });
});

describe('new title badge outside the sheet', () => {
  it('stays off the ranking list and the podium until the sheet opens, and shows once there, at ×1', async () => {
    atTextSize(1);
    const ana = await savedAna();
    const id = await playGame(tableOf(ana), DAY_MS, { first: 'champion' });
    setParams({ id });
    await renderApp(<EndScreen />);

    // The podium's steps are drawn, hidden from screen readers.
    expect(screen.getByLabelText('1er : Ana', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.queryByText(NEW, { includeHiddenElements: true })).not.toBeOnTheScreen();
    expect(screen.queryByLabelText(new RegExp(NEW), { includeHiddenElements: true })).not.toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: /^1er : Ana/ }));

    expect(screen.getAllByText(NEW, { includeHiddenElements: true })).toHaveLength(1);
  });

  it('stays off the profile’s showcase of titles', async () => {
    const ana = await savedAna();
    await playGame(tableOf(ana), DAY_MS, { first: 'champion' });
    const collection = titleCollection(testApp().store.getState().games, ana.id);
    await renderApp(<TitleShowcase titles={collection} found={collection.length} canExpand={false} isExpanded={false} onToggle={() => {}} />);

    expect(screen.getByText(fr.titles.names.champion)).toBeOnTheScreen();
    expect(screen.queryByText(NEW)).not.toBeOnTheScreen();
  });
});
