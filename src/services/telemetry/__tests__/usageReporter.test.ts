import { beforeEach, describe, expect, it } from '@jest/globals';
import { getCatalogGame } from '@/catalog/entries';
import { SEND_USAGE } from '@/domain/preferences';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { startTrial } from '@/services/tour/trialCases';
import { createTrialLedgerStore } from '@/services/tour/trialLedger';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';

const SERVER = 'https://telemetry.test';
const DAY_MS = 86_400_000;
const TABLE = ['Ben', 'Cléo'].map((guestName, color) => ({ guestName, color }));

let app: TestApp;

/** The events the server was sent: each name with its properties. */
const events = () =>
  app.transport.posts
    .filter(({ url }) => url === `${SERVER}/usage`)
    .map(({ body }) => [body.event_name, JSON.parse(String(body.properties)) as unknown]);

const startQuickGame = (): Promise<Game> =>
  app.services.games.start({ templateId: null, name: 'Chez Mamie', rules: QUICK_RULES, participants: TABLE });

beforeEach(() => {
  app = createTestApp();
  app.telemetrySetup.url = SERVER;
  app.store.getState().hydrate({ players: [], templates: [], games: [] });
  app.store.getState().setPreference(SEND_USAGE.key, 'on');
});

describe('the usage reporter', () => {
  it('tells that a game was created and ended by hand, without the name the user gave it', async () => {
    const { id } = await startQuickGame();
    await app.services.games.finish(id);

    expect(events()).toEqual([
      ['game_created', { game: 'custom' }],
      ['game_finished', { game: 'custom' }],
    ]);
  });

  it('names a game of the catalogue by its id', async () => {
    const skyjo = required(getCatalogGame('skyjo'), 'Skyjo in the catalogue');

    await app.services.games.startFromCatalog(skyjo, 'fr', { name: 'Skyjo', rules: skyjo.rules, participants: TABLE });

    expect(events()).toEqual([['game_created', { game: 'skyjo' }]]);
  });

  it('tells once that the rules ended a game, not of the rounds before nor of a correction after', async () => {
    const game = await app.services.games.start({
      templateId: null,
      name: 'Chez Mamie',
      rules: { ...QUICK_RULES, targetScore: 100 },
      participants: TABLE,
    });
    const [ben, cleo] = seatIdsOf(game, 2);

    await app.services.games.submitRound(game.id, { [ben]: 10, [cleo]: 20 });
    const ended = await app.services.games.submitRound(game.id, { [ben]: 100, [cleo]: 20 });
    await app.services.games.submitRound(game.id, { [ben]: 110, [cleo]: 20 }, { replaceIndex: 2 });

    expect(ended.status).toBe('finished');
    expect(events().map(([name]) => name)).toEqual(['game_created', 'game_finished']);
  });

  it('calls a game whose catalogue id is not in the catalogue custom, as a restored backup can hold any text', async () => {
    const game = await startQuickGame();
    app.store.getState().putGame({ ...game, catalogId: 'Chez Mamie' });

    await app.services.games.finish(game.id);

    expect(events().at(-1)).toEqual(['game_finished', { game: 'custom' }]);
  });

  it('says nothing of the trial game of the tour', async () => {
    const own = await app.services.players.save({ name: 'Zoe', avatar: 'superhero' });
    const { store, services, storage, db } = app;
    const ledger = createTrialLedgerStore({ storage, errors: services.errors });

    const { gameId } = await startTrial({ store, ledger, ...services, newId: db.newId }, own.id, 'Quick game');
    await services.games.finish(gameId);

    expect(events()).toEqual([]);
  });

  it('tells of a backup exported and restored, and not of the games it brings', async () => {
    await startQuickGame();
    await app.services.backup.share('Backup');
    const backup = app.services.backup.create();

    await app.services.backup.restore(backup, 'replace');

    expect(events().slice(1)).toEqual([
      ['backup_exported', {}],
      ['backup_restored', { mode: 'replace' }],
    ]);
  });

  it('gives the events of one launch the same id, and never stores it', async () => {
    const { id } = await startQuickGame();
    await app.services.games.finish(id);

    const [created, finished] = app.transport.posts.map(({ body }) => String(body.anonymous_id));

    expect(finished).toBe(created);
    expect([...app.storage.values.values()].some((value) => value.includes(String(created)))).toBe(false);
  });

  it('loses an event the server does not take', async () => {
    app.transport.state.takes = false;

    await startQuickGame();

    expect(app.transport.posts).toHaveLength(1);
    expect(app.storage.get('keptErrors')).toBeNull();
    expect(app.errorLog.count()).toBe(0);
  });

  it.each([
    ['without a yes', () => app.store.getState().setPreference(SEND_USAGE.key, 'off')],
    ['while there is no server', () => Object.assign(app.telemetrySetup, { url: null })],
  ])('sends nothing %s', async (_when, arrange) => {
    arrange();

    await startQuickGame();

    expect(app.transport.posts).toEqual([]);
  });
});

describe('the consent and the opening', () => {
  it.each([
    ['the question', 'question', () => app.services.telemetry.answer(true)],
    ['the settings', 'settings', () => app.services.telemetry.allow('usage', true)],
  ])('tells of a yes given from %s', (_where, from, agree) => {
    agree();

    expect(events()).toEqual([['usage_allowed', { seniority: '0', from }]]);
  });

  it('says nothing of a no, nor of a yes to the errors alone', () => {
    app.services.telemetry.answer(false);
    app.services.telemetry.allow('errors', true);

    expect(events()).toEqual([]);
  });

  it('tells of each launch, with how long the user has had the app', async () => {
    await app.services.players.save({ name: 'Zoe', avatar: 'superhero' });
    app.storage.set(SEND_USAGE.key, 'on');
    app.clock.nowMs += 8 * DAY_MS;

    await app.services.app.start();
    await app.services.app.start();

    expect(events()).toEqual([['app_open', { seniority: '7-29', version: '1.0.0-test' }]]);
  });
});
