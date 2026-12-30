import { beforeEach, describe, expect, it } from '@jest/globals';
import { getCatalogGame } from '@/catalog/entries';
import { SEND_USAGE } from '@/domain/preferences';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { allowUsage, usageSent } from '@/test/usageSent';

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

  it('does not repeat a catalogue id the catalogue does not have, as a restored backup can hold any text', async () => {
    const game = await startQuickGame();
    app.store.getState().putGame({ ...game, catalogId: 'Chez Mamie' });

    await app.services.games.finish(game.id);

    expect(events().at(-1)).toEqual(['game_finished', expect.objectContaining({ game: 'quick' })]);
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
});
