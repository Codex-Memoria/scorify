import { beforeEach, describe, expect, it } from '@jest/globals';
import { getCatalogGame } from '@/catalog/entries';
import { OFFERED_GAMES } from '@/catalog/list';
import { ownRulesOf } from '@/catalog/ownRules';
import { SEND_USAGE } from '@/domain/preferences';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { startTrial } from '@/services/tour/trialCases';
import { createTrialLedgerStore } from '@/services/tour/trialLedger';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { allowUsage, usageSent } from '@/test/usageSent';

const DAY_MS = 86_400_000;
const TABLE = ['Ben', 'Cléo'].map((guestName, color) => ({ guestName, color }));

let app: TestApp;

const events = () => usageSent(app);

const startQuickGame = (): Promise<Game> =>
  app.services.games.start({ templateId: null, name: 'Chez Mamie', rules: QUICK_RULES, participants: TABLE });

beforeEach(() => {
  app = createTestApp();
  app.store.getState().hydrate({ players: [], templates: [], games: [] });
  allowUsage(app);
});

describe('the usage reporter', () => {
  it('tells that a game was created and ended by hand, without the name the user gave it', async () => {
    const { id } = await startQuickGame();
    await app.services.games.finish(id);

    expect(events()).toEqual([
      ['game_created', { game: 'quick', play: '1', people: '2' }],
      ['game_finished', { game: 'quick', play: '1', people: '2', rounds: '0', minutes: '0-14', end: 'manual' }],
    ]);
  });

  it('names a game of the catalogue by its id', async () => {
    const skyjo = required(getCatalogGame('skyjo'), 'Skyjo in the catalogue');

    await app.services.games.startFromCatalog(skyjo, 'fr', { name: 'Skyjo', rules: skyjo.rules, participants: TABLE });

    expect(events()).toEqual([['game_created', { game: 'skyjo', play: '1', people: '2' }]]);
  });

  it('finds the rules of each game of the catalogue unchanged, as long as nobody changes them', async () => {
    for (const entry of OFFERED_GAMES) {
      const template = await app.services.templates.ensureCatalogGame(entry, 'de');
      const rules = required(ownRulesOf(template, entry), `the rules of ${entry.id}`);
      await app.services.games.start({ templateId: template.id, name: template.name, rules, participants: TABLE });
    }

    expect(events()).toEqual(OFFERED_GAMES.map(({ id }) => ['game_created', { game: id, play: '1', people: '2' }]));
  });

  it('calls a game made by hand custom, never by its name', async () => {
    const { id } = await app.services.templates.save({ ...QUICK_RULES, name: 'Chez Mamie' });

    await app.services.games.start({ templateId: id, name: 'Chez Mamie', rules: QUICK_RULES, participants: TABLE });

    expect(events()).toEqual([['game_created', { game: 'custom', play: '1', people: '2' }]]);
  });

  it('tells that a game ended by hand plays on, then ends again', async () => {
    const { id } = await startQuickGame();
    await app.services.games.finish(id);
    await app.services.games.resume(id);
    await app.services.games.finish(id);

    expect(
      events()
        .slice(1)
        .map(([name]) => name)
    ).toEqual(['game_finished', 'game_reopened', 'game_finished']);
    expect(events()[2]).toEqual(['game_reopened', { game: 'quick' }]);
  });

  it('tells that a running game was deleted, with the rounds it had, and nothing of a finished one', async () => {
    const running = await startQuickGame();
    const finished = await startQuickGame();
    const [ben, cleo] = seatIdsOf(running, 2);
    await app.services.games.submitRound(running.id, { [ben]: 1, [cleo]: 2 });
    await app.services.games.finish(finished.id);
    const before = events().length;

    await app.services.games.deleteMany([running.id, finished.id]);

    expect(events().slice(before)).toEqual([['game_deleted', { game: 'quick', rounds: '1' }]]);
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

  it('does not repeat a catalogue id the catalogue does not have, as a restored backup can hold any text', async () => {
    const game = await startQuickGame();
    app.store.getState().putGame({ ...game, catalogId: 'Chez Mamie' });

    await app.services.games.finish(game.id);

    expect(events().at(-1)).toEqual(['game_finished', expect.objectContaining({ game: 'quick' })]);
  });

  it('says nothing of the trial game of the tour', async () => {
    const own = await app.services.players.save({ name: 'Zoe', avatar: 'superhero' });
    const { store, services, storage, db } = app;
    const ledger = createTrialLedgerStore({ storage, errors: services.errors });

    const { gameId } = await startTrial({ store, ledger, ...services, newId: db.newId }, own.id, 'Quick game');
    const trial = required(
      store.getState().games.find(({ id }) => id === gameId),
      'the trial game'
    );
    services.usage.reportShare(trial);
    await services.games.finish(gameId);
    await services.games.resume(gameId);
    await services.games.delete(gameId);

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
