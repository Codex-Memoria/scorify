import { avatarPlace } from '@/domain/avatars/avatars';
import React from 'react';
import { readdirSync } from 'fs';
import { join, relative } from 'path';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { CATALOG } from '@/catalog/list';
import { entrySheet } from '@/domain/game/entrySheet';
import { sheetRoute } from '@/features/play/utils/sheetRoute';
import type { GameId } from '@/domain/game/ids';
import { toParticipantId, toTemplateId } from '@/domain/game/ids';
import { withCounting } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Player } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { radiosOutsideGroups, repeatedButtonNames } from '@/test/a11y';
import { textsInFixedHeights } from '@/test/fixedHeights';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

// Every route opens with realistic data and has a heading screen readers jump to, so a crash on
// first render anywhere fails here rather than on a phone. The routes are read from src/app.

const APP_DIR = join(__dirname, '..', 'app');

/** Every route file under src/app, as Expo Router names it: « game/[id]/tarot », « (tabs)/index ». */
function routesIn(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return routesIn(path);
    return entry.name.endsWith('.tsx') && entry.name !== '_layout.tsx' ? [relative(APP_DIR, path).replace(/\.tsx$/, '')] : [];
  });
}

const guests = (count: number) => Array.from({ length: count }, (_, i) => ({ guestName: `Invité ${i + 1}`, color: i }));

/** The seat counts a catalogue game is tried with, in turn: the sheets of two sides take exactly two seats, the others any number. */
const SEAT_COUNTS = [2, 4];

/** A game from the catalogue whose rounds are entered on the sheet at `route`, with as many seats as the sheet takes. */
async function gameOnSheet(route: string): Promise<GameId> {
  for (const entry of CATALOG) {
    for (const seats of SEAT_COUNTS) {
      const participants = guests(seats);
      if (
        sheetRoute(
          entrySheet({ rulesSnapshot: entry.rules, participants: participants.map((p, i) => ({ ...p, id: toParticipantId(`s${i}`) })), rounds: [] })
        ) !== route
      )
        continue;
      const game = await testApp().services.games.start({ templateId: null, name: entry.name.fr, rules: entry.rules, participants });
      return game.id;
    }
  }
  throw new Error(`No catalogue game is entered on the sheet at ${route}`);
}

/** The id of the saved game the seed makes, which the route `games/[id]` opens. */
const SAVED_GAME_ID = 't1';

/** What `seed` leaves in the store: a player, a game in progress, a finished game and a game counted in finish order. */
interface Seeded {
  readonly ana: Player;
  readonly running: Game;
  readonly done: Game;
  readonly ranked: Game;
  readonly race: Game;
}

async function seed(): Promise<Seeded> {
  const { services } = testApp();
  const ana = await services.players.save({ name: 'Ana', avatar: 'superhero' });
  await services.players.save({ name: 'Ben', avatar: 'alien' });
  await services.templates.save({ ...QUICK_RULES, id: toTemplateId(SAVED_GAME_ID), name: 'Skyjo', targetScore: 100 });
  const players = testApp()
    .store.getState()
    .players.map((p) => ({ playerId: p.id, color: avatarPlace(p.avatar) }));
  const running = await services.games.start({
    templateId: toTemplateId(SAVED_GAME_ID),
    name: 'Skyjo',
    rules: { ...QUICK_RULES, targetScore: 100 },
    participants: players,
  });
  await services.games.submitRound(running.id, Object.fromEntries(running.participants.map((p, i) => [p.id, 10 * (i + 1)])));
  const done = await services.games.start({ templateId: null, name: 'Uno', rules: QUICK_RULES, participants: players });
  await services.games.submitRound(done.id, Object.fromEntries(done.participants.map((p, i) => [p.id, 5 * (i + 1)])));
  await services.games.finish(done.id);
  // No game of the catalogue is counted in finish order, so the sheet's route has its own game.
  const ranked = await services.games.start({
    templateId: null,
    name: 'Course',
    rules: { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false },
    participants: players,
  });
  // Nor is any counted point by point.
  const race = await services.games.start({
    templateId: null,
    name: 'Partie rapide',
    rules: { ...withCounting(QUICK_RULES, 'perPoint') },
    participants: players,
  });
  return { ana, running, done, ranked, race };
}

/** The params a route needs to show something: the game, player or saved game it is about. */
async function paramsFor(route: string): Promise<Record<string, string>> {
  const { ana, running, done, ranked, race } = await seed();
  if (route === 'game/[id]/end') return { id: done.id };
  if (route === 'game/[id]/finish-order') return { id: ranked.id };
  if (route === 'game/[id]/per-point') return { id: race.id };
  if (['game/[id]/index', 'game/[id]/order', 'game/[id]/rules', 'game/[id]/who-starts', 'game/[id]/round'].includes(route)) return { id: running.id };
  if (route.startsWith('game/[id]/')) return { id: await gameOnSheet(route.slice('game/[id]/'.length)) };
  if (route === '(tabs)/players/[id]' || route === 'players/edit') return { id: ana.id };
  if (route === 'games/[id]') return { id: SAVED_GAME_ID };
  if (route === 'games/guide') return { catalogId: 'skyjo' };
  return {};
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('every screen opens', () => {
  it('finds more than 30 route files, so the table below is never empty', () => {
    expect(routesIn(APP_DIR).length).toBeGreaterThan(30);
  });

  it.each(routesIn(APP_DIR))('%s', async (route) => {
    setParams(await paramsFor(route));
    const Screen = jest.requireActual<{ default: React.ComponentType }>(`@/app/${route}`).default;
    await renderApp(<Screen />);
    expect(screen.queryByText(fr.game.missing)).toBeNull();
    expect(screen.queryByText(fr.game.wrongSheet)).toBeNull();
    expect(screen.getAllByRole('header').length).toBeGreaterThan(0);
    // Large system text: no text sits in a box of fixed height that would cut it (Dynamic Type).
    expect(textsInFixedHeights(screen.toJSON())).toEqual([]);
    expect(radiosOutsideGroups(screen)).toEqual([]);
    // Voice control and screen readers tell two buttons apart by name.
    expect(repeatedButtonNames(screen)).toEqual([]);
  });
});
