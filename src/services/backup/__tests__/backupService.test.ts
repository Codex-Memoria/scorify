import { beforeEach, describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Backup } from '@/domain/backup/backup';
import type { FinishedGame, Game } from '@/domain/game/types';
import { required } from '@/test/required';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { toGameId, toTemplateId } from '@/domain/game/ids';
import { draftsKept, keepDrafts } from '@/test/gameDrafts';
import { seatIdsOf } from '@/test/seats';

let app: TestApp;

/** An app over an empty database, started. */
async function startApp(): Promise<TestApp> {
  app = createTestApp({ nowMs: 1_000 });
  await app.services.app.start();
  return app;
}

beforeEach(startApp);

function startGame(): Promise<Game> {
  const participants = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
  return app.services.games.start({ templateId: null, name: 'Test', rules: QUICK_RULES, participants });
}

describe('backup', () => {
  it('exports the data and restores it after the phone is wiped', async () => {
    const game = await startGame();
    await app.services.players.save({ name: 'Ana', avatar: 'superhero' });
    const backup = app.services.backup.create();

    await startApp();
    await app.services.backup.restore(backup, 'replace');

    expect(app.store.getState().games.map((g) => g.id)).toEqual([game.id]);
    expect(app.store.getState().players.map((p) => p.name)).toEqual(['Ana']);
    expect([...app.db.tables.games.keys()]).toEqual([game.id]);
  });

  it('dates the file', () => {
    expect(app.services.backup.create().exportedAt).toBe(1_000);
  });

  it('merging a file in export order leaves the phone’s player as it is, in the store and in the database', async () => {
    const bob = await app.services.players.save({ name: 'Bob', avatar: 'superhero' });
    const alice = await app.services.players.save({ name: 'Alice', avatar: 'alien' });
    const exported = app.services.backup.create();
    await app.services.players.delete(alice.id);
    await app.services.players.save({ id: bob.id, name: 'Alice', avatar: 'superhero' });

    await app.services.backup.restore(exported, 'merge');

    const players = app.store.getState().players.map((p) => [p.id, p.name]);
    expect(players).toEqual(
      expect.arrayContaining([
        [bob.id, 'Alice'],
        [alice.id, 'Alice 2'],
      ])
    );
    expect(players).toHaveLength(2);
    expect(app.db.tables.players.get(bob.id)).toMatchObject({ name: 'Alice' });
  });

  it('merging writes only what the file adds', async () => {
    const own = await startGame();
    const exported = app.services.backup.create();
    const fromFile = { ...own, id: toGameId('from-file') };
    app.db.tables.games.set(own.id, 'not rewritten');

    await app.services.backup.restore({ ...exported, games: [fromFile] }, 'merge');

    expect(app.db.tables.games.get(own.id)).toBe('not rewritten');
    expect(app.db.stored('games', fromFile.id)).toEqual(fromFile);
  });

  it('replacing drops what the file does not have, merging keeps it', async () => {
    const kept = await startGame();
    const backup = app.services.backup.create();
    const extra = await startGame();

    expect(await app.services.backup.restore(backup, 'merge')).toBe(2);
    expect(
      app.store
        .getState()
        .games.map((g) => g.id)
        .sort()
    ).toEqual([kept.id, extra.id].sort());

    expect(await app.services.backup.restore(backup, 'replace')).toBe(1);
    expect(app.store.getState().games.map((g) => g.id)).toEqual([kept.id]);
    expect(app.db.tables.games.has(extra.id)).toBe(false);
  });

  it('merging writes the templates the file adds', async () => {
    await app.services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo' });
    const backup = app.services.backup.create();
    await startApp();

    await app.services.backup.restore(backup, 'merge');

    expect([...app.db.tables.templates.keys()]).toEqual(['t1']);
    expect(app.store.getState().templates.map((t) => t.id)).toEqual(['t1']);
  });

  it('refuses data that repeats an id, and writes nothing', async () => {
    const ana = await app.services.players.save({ name: 'Ana', avatar: 'superhero' });
    const backup = { ...app.services.backup.create(), players: [ana, ana] };

    await expect(app.services.backup.restore(backup, 'replace')).rejects.toMatchObject({
      message: 'Backup replace refused',
      cause: expect.objectContaining({ message: `Backup players hold id ${ana.id} twice` }),
    });

    expect(app.store.getState().players).toEqual([ana]);
    expect([...app.db.tables.players.keys()]).toEqual([ana.id]);
  });

  it('replacing drops the players and templates the file does not have from the database', async () => {
    const backup = app.services.backup.create();
    await app.services.players.save({ name: 'Ana', avatar: 'superhero' });
    await app.services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo' });

    await app.services.backup.restore(backup, 'replace');

    expect(app.db.tables.players.size).toBe(0);
    expect(app.db.tables.templates.size).toBe(0);
    expect(app.store.getState().templates).toEqual([]);
  });

  it('replacing keeps in the database what the file also holds', async () => {
    const ana = await app.services.players.save({ name: 'Ana', avatar: 'superhero' });
    await app.services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo' });
    const game = await startGame();
    const backup = app.services.backup.create();

    await app.services.backup.restore(backup, 'replace');

    expect([...app.db.tables.players.keys()]).toContain(ana.id);
    expect([...app.db.tables.templates.keys()]).toEqual(['t1']);
    expect([...app.db.tables.games.keys()]).toEqual([game.id]);
  });

  it('replacing forgets the drafts of the games it drops and keeps those of the games it keeps', async () => {
    const kept = await startGame();
    const backup = app.services.backup.create();
    const dropped = await startGame();
    keepDrafts(app.services, kept);
    keepDrafts(app.services, dropped);

    await app.services.backup.restore(backup, 'replace');

    expect(draftsKept(app.services, dropped)).toEqual([]);
    expect(draftsKept(app.services, kept)).toEqual(['round', 'match', 'order', 'sheet', 'points']);
  });

  it('keeps the drafts of the games it would drop when the import cannot be written', async () => {
    const backup = app.services.backup.create();
    const game = await startGame();
    keepDrafts(app.services, game);
    app.db.writes.deleteGame = () => Promise.reject(new Error('disk full'));

    await expect(app.services.backup.restore(backup, 'replace')).rejects.toThrow('disk full');

    expect(draftsKept(app.services, game)).toEqual(['round', 'match', 'order', 'sheet', 'points']);
  });

  it('leaves the phone as it was when the import cannot be written', async () => {
    const backup = app.services.backup.create();
    const game = await startGame();
    app.db.writes.deleteGame = () => Promise.reject(new Error('disk full'));

    await expect(app.services.backup.restore(backup, 'replace')).rejects.toThrow('disk full');

    expect(app.store.getState().games.map((g) => g.id)).toEqual([game.id]);
    expect(app.db.tables.games.has(game.id)).toBe(true);
  });

  it('leaves the phone as it was when an imported game’s titles cannot be written', async () => {
    const game = await startGame();
    const [a, b] = seatIdsOf(game, 2);
    await app.services.games.submitRound(game.id, { [a]: 10, [b]: 4 });
    await app.services.games.finish(game.id);
    // A file whose finished game has no titles: the import gives it some.
    const games = app.store.getState().games.map((g) => {
      if (g.status !== 'finished') return g;
      const { titles: _titles, ...untitled } = g;
      return untitled;
    });
    const backup = { ...app.services.backup.create(), games };
    await startApp();
    const ana = await app.services.players.save({ name: 'Ana', avatar: 'superhero' });
    const saveGame = app.db.writes.saveGame;
    app.db.writes.saveGame = (g) => (g.status === 'finished' && g.titles ? Promise.reject(new Error('disk full')) : saveGame(g));

    await expect(app.services.backup.restore(backup, 'replace')).rejects.toThrow('disk full');

    expect([...app.db.tables.players.keys()]).toEqual([ana.id]);
    expect(app.db.tables.games.size).toBe(0);
    expect(app.store.getState().players).toEqual([ana]);
  });
});

describe('importing a history without titles', () => {
  /** A backup of `count` finished games that hold no titles. */
  async function untitledBackup(count: number): Promise<Backup> {
    const game = await startGame();
    const [a, b] = seatIdsOf(game, 2);
    await app.services.games.submitRound(game.id, { [a]: 10, [b]: 4 });
    await app.services.games.finish(game.id);
    const backup = app.services.backup.create();
    const { titles: _titles, ...untitled } = backup.games[0] as FinishedGame;
    await startApp();

    return { ...backup, games: Array.from({ length: count }, (_, i) => ({ ...untitled, id: toGameId(`g${i}`), endedAt: 2_000 + i })) };
  }

  it('gives every finished game its titles', async () => {
    const backup = await untitledBackup(12);

    await app.services.backup.restore(backup, 'replace');

    const { games } = app.store.getState();
    expect(games).toHaveLength(12);
    expect(games.filter((g) => g.status === 'finished' && g.titles)).toHaveLength(12);
  });

  it('leaves the screen its turn before the import ends', async () => {
    const backup = await untitledBackup(12);
    const order: string[] = [];
    setTimeout(() => order.push('screen'), 0);

    await app.services.backup.restore(backup, 'replace');
    order.push('import');

    expect(order).toEqual(['screen', 'import']);
  });

  it('keeps a game started while the titles are worked out', async () => {
    const backup = await untitledBackup(12);
    let started: Game | undefined;
    setTimeout(() => void startGame().then((game) => (started = game)), 0);

    await app.services.backup.restore(backup, 'merge');

    expect(app.store.getState().games.map((g) => g.id)).toContain(required(started, 'the game started meanwhile').id);
    expect(app.store.getState().games).toHaveLength(13);
  });
});

describe('backup files', () => {
  it('shares a file holding everything on the phone', async () => {
    const game = await startGame();

    await app.services.backup.share('Exporter');

    expect(app.backupFiles.shared.map((b) => b.games.map((g) => g.id))).toEqual([[game.id]]);
  });

  it('says when the shared file is too large to be picked back', async () => {
    expect(await app.services.backup.share('Exporter')).toBe('shared');
    app.backupFiles.shareResult = 'sharedTooLarge';

    expect(await app.services.backup.share('Exporter')).toBe('sharedTooLarge');
  });

  it('reads back the file the user picks, or nothing when they cancel', async () => {
    expect(await app.services.backup.pick()).toBeNull();
    app.backupFiles.next = { ok: false, error: 'notABackup' };

    expect(await app.services.backup.pick()).toEqual({ ok: false, error: 'notABackup' });
    expect(app.errorLog.entries).toEqual([]);
  });

  it('logs the field at fault when the picked file is damaged, and hands the refusal back', async () => {
    const cause = new Error('games[0].color: not a colour');
    app.backupFiles.next = { ok: false, error: 'invalid', cause };

    expect(await app.services.backup.pick()).toEqual({ ok: false, error: 'invalid', cause });

    expect(app.errorLog.entries).toEqual([expect.objectContaining({ error: expect.objectContaining({ message: 'Backup file refused', cause }) })]);
  });
});
