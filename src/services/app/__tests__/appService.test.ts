import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { seedData } from '@/services/app/seedData';
import type { DemoData } from '@/services/ports';
import { createTestApp } from '@/test/testApp';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';

const finishedWithoutTitles: FinishedGame = {
  id: toGameId('old'),
  templateId: null,
  name: 'Test',
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
    { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
  ],
  rounds: [{ index: 1, scores: bySeat({ a: 3, b: 1 }) }],
  status: 'finished',
  endReason: 'manual',
  startedAt: 1,
  endedAt: 2,
};

const demo: DemoData = { players: [{ id: toPlayerId('p1'), name: 'Ana', avatar: 'superhero', createdAt: 0 }], templates: [], games: [] };

describe('starting the app', () => {
  it('loads what the database holds and becomes ready', async () => {
    const app = createTestApp({ nowMs: 1_000 });
    app.db.tables.players.set('p1', { id: 'p1', name: 'Ana', avatar: 'superhero', createdAt: 0 });

    await app.services.app.start();

    expect(app.store.getState()).toMatchObject({ ready: true, players: [{ name: 'Ana' }] });
  });

  it('gives titles to the finished games that have none, and saves them', async () => {
    const app = createTestApp();
    app.db.tables.games.set(finishedWithoutTitles.id, JSON.stringify(finishedWithoutTitles));

    await app.services.app.start();

    expect(app.db.stored('games', 'old')).toMatchObject({ titles: { a: expect.anything(), b: expect.anything() } });
  });

  it('counts the damaged records it left out until the user has been told', async () => {
    const app = createTestApp();
    app.db.tables.games.set('bad', '{');
    app.db.tables.templates.set('bad', '{');

    await app.services.app.start();
    expect(app.store.getState().unreadableRecords).toBe(2);

    app.services.app.acknowledgeUnreadableRecords();
    expect(app.store.getState().unreadableRecords).toBe(0);
  });

  it('opens the database once when started twice', async () => {
    const app = createTestApp();
    let opened = 0;
    app.db.openDatabase = async () => {
      opened += 1;
    };

    await Promise.all([app.services.app.start(), app.services.app.start()]);

    expect(opened).toBe(1);
  });

  it.each(['loadGames', 'openDatabase'] as const)('can start again after %s failed', async (step) => {
    const app = createTestApp();
    const working = { [step]: app.db[step] };
    Object.assign(app.db, { [step]: () => Promise.reject(new Error('disk locked')) });
    await expect(app.services.app.start()).rejects.toThrow('disk locked');
    Object.assign(app.db, working);

    await app.services.app.start();

    expect(app.store.getState().ready).toBe(true);
  });
});

describe('demo data', () => {
  it('writes the demo data on a first launch', async () => {
    const app = createTestApp({ meta: {}, demoData: () => demo });

    await app.services.app.start();

    expect(app.store.getState().players.map((p) => p.name)).toEqual(['Ana']);
    expect(app.db.tables.meta.get('seeded')).toBe('1');
  });

  it('writes the demo templates and games, the finished ones with their titles', async () => {
    const app = createTestApp({ meta: {}, demoData: seedData });

    await app.services.app.start();

    const { templates, games } = app.store.getState();
    const finished = games.filter((game) => game.status === 'finished');
    expect([app.db.tables.templates.size, app.db.tables.games.size]).toEqual([templates.length, games.length]);
    expect(finished.length).toBeGreaterThan(0);
    for (const game of finished) expect(app.db.stored('games', game.id)).toHaveProperty('titles');
  });

  it('leaves a phone that already had its demo data alone', async () => {
    const app = createTestApp({ meta: { seeded: '1' }, demoData: () => demo });

    await app.services.app.start();

    expect(app.store.getState().players).toEqual([]);
  });
});

describe('a trial game left behind by a killed tour', () => {
  /** An app whose database holds the user's player, the trial game and its two players, and whose ledger names the last two. */
  function appKilledMidTour(): ReturnType<typeof createTestApp> {
    const app = createTestApp();
    const players = ['Zoe', 'Alice', 'Bob'].map((name) => ({ id: name.toLowerCase(), name, avatar: 'superhero', createdAt: 0 }));
    for (const player of players) app.db.tables.players.set(player.id, player);
    const trial: FinishedGame = { ...finishedWithoutTitles, id: toGameId('trial'), name: 'Quick game' };
    app.db.tables.games.set(trial.id, JSON.stringify(trial));
    app.storage.set('tourTrial', JSON.stringify({ gameId: 'trial', playerIds: ['alice', 'bob'] }));
    return app;
  }

  it('is deleted before the app is ready, the user’s player staying', async () => {
    const app = appKilledMidTour();
    const readyWhenDeleted: boolean[] = [];
    const { deleteGame } = app.db.writes;
    app.db.writes.deleteGame = async (id) => {
      readyWhenDeleted.push(app.store.getState().ready);
      return deleteGame(id);
    };

    await app.services.app.start();

    expect(readyWhenDeleted).toEqual([false]);
    expect(app.store.getState()).toMatchObject({ ready: true, games: [], players: [{ name: 'Zoe' }] });
    expect(app.storage.values.has('tourTrial')).toBe(false);
  });

  it('does not fail the start when it cannot be deleted: the failure is logged and the ledger kept for the next start', async () => {
    const app = appKilledMidTour();
    app.db.writes.deleteGame = () => Promise.reject(new Error('disk locked'));

    await app.services.app.start();

    expect(app.store.getState().ready).toBe(true);
    expect(app.storage.values.has('tourTrial')).toBe(true);
    expect(app.errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('Trial game not deleted')]);
  });
});
