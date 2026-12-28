import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, GameTemplate, Player } from '@/domain/game/types';
import type { MigrationStep } from '@/platform/database';
import { createDatabase } from '@/platform/database';
import type { AppDatabase } from '@/services/ports';
import { createMemoryDatabase } from '@/test/memoryDatabase';
import type { SqliteHandle } from '@/test/sqlite';
import { openNodeSqlite } from '@/test/sqlite';

// The real adapter over a real SQLite database, reopened on the same handle as a file would be.
let mockHandle: SqliteHandle;
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockHandle }));

const recorded: unknown[] = [];
const errors = { record: (_kind: string, error: unknown) => void recorded.push(error) };

async function openSqlite(migrations: readonly MigrationStep[] = []): Promise<AppDatabase> {
  const db = createDatabase(errors, migrations);
  await db.openDatabase();
  return db;
}

async function openMemory(): Promise<AppDatabase> {
  const db = createMemoryDatabase({});
  await db.openDatabase();
  return db;
}

const ana: Player = { id: toPlayerId('p-ana'), name: 'Ana', avatar: 'fox', createdAt: 1 };
const ben: Player = { id: toPlayerId('p-ben'), name: 'Ben', avatar: 'chef', createdAt: 2 };
const skyjo: GameTemplate = { ...QUICK_RULES, id: toTemplateId('t-skyjo'), name: 'Skyjo', createdAt: 3, winCondition: 'lowest', targetScore: 100 };
const [seatA, seatB] = [toParticipantId('s-a'), toParticipantId('s-b')];
const finished: Game = {
  id: toGameId('g-1'),
  templateId: skyjo.id,
  name: 'Skyjo',
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: seatA, playerId: ana.id, color: 2 },
    { id: seatB, guestName: 'Cléo', color: 4 },
  ],
  rounds: [
    { index: 1, scores: { [seatA]: 12, [seatB]: -3 } },
    { index: 2, scores: { [seatA]: 5, [seatB]: 40 }, held: 10 },
  ],
  status: 'finished',
  startedAt: 10,
  endReason: 'manual',
  endedAt: 20,
  titles: { [seatA]: { id: 'nemesis', value: 5, rival: seatB }, [seatB]: { id: 'bullseye', value: 777 } },
};

beforeEach(() => {
  mockHandle = openNodeSqlite();
  recorded.length = 0;
});

describe.each([
  ['SQLite', openSqlite],
  ['in-memory stand-in', openMemory],
])('%s database', (_name, open) => {
  it('gives players back as saved', async () => {
    const db = await open();

    await db.savePlayer(ana);
    await db.savePlayer(ben);

    const players = await db.loadPlayers();
    expect([...players].sort((a, b) => a.name.localeCompare(b.name))).toEqual([ana, ben]);
  });

  it('replaces a player saved again under the same id, and deletes one by id', async () => {
    const db = await open();
    await db.savePlayer(ana);
    await db.savePlayer(ben);

    await db.savePlayer({ ...ana, name: 'Anaïs' });
    await db.deletePlayer(ben.id);

    expect(await db.loadPlayers()).toEqual([{ ...ana, name: 'Anaïs' }]);
  });

  it('gives saved games and templates back whole, absent fields still absent', async () => {
    const db = await open();

    await db.saveTemplate(skyjo);
    await db.saveGame(finished);

    expect(await db.loadTemplates()).toEqual([skyjo]);
    const [game] = await db.loadGames();
    expect(game).toStrictEqual(finished);
  });

  it('deletes a game and a template by id', async () => {
    const db = await open();
    await db.saveTemplate(skyjo);
    await db.saveGame(finished);

    await db.deleteGame(finished.id);
    await db.deleteTemplate(skyjo.id);

    expect([await db.loadGames(), await db.loadTemplates()]).toEqual([[], []]);
  });

  it('deletes every record at once and keeps the settings', async () => {
    const db = await open();
    await db.savePlayer(ana);
    await db.saveTemplate(skyjo);
    await db.saveGame(finished);
    await db.setMeta('seeded', '1');

    await db.deleteAllRecords();

    expect([await db.loadPlayers(), await db.loadTemplates(), await db.loadGames()]).toEqual([[], [], []]);
    expect(await db.getMeta('seeded')).toBe('1');
  });

  it('has no setting for a key never written, and keeps one once written', async () => {
    const db = await open();
    expect(await db.getMeta('seeded')).toBeNull();

    await db.setMeta('seeded', '1');

    expect(await db.getMeta('seeded')).toBe('1');
  });

  it('undoes every write of a transaction that throws, and keeps those of one that ends', async () => {
    const db = await open();

    await expect(
      db.runInTransaction(async (tx) => {
        await tx.savePlayer(ana);
        throw new Error('disk full');
      })
    ).rejects.toThrow('disk full');
    await db.runInTransaction((tx) => tx.savePlayer(ben));

    expect(await db.loadPlayers()).toEqual([ben]);
  });

  it('keeps a write made beside a transaction out of it, so its rollback leaves that write alone', async () => {
    const db = await open();
    let release = (): void => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });

    const transaction = db.runInTransaction(async (tx) => {
      await tx.savePlayer(ana);
      await held;
      throw new Error('disk full');
    });
    const beside = db.savePlayer(ben);
    release();

    await expect(transaction).rejects.toThrow('disk full');
    await beside;
    expect(await db.loadPlayers()).toEqual([ben]);
  });
});

describe('SQLite database', () => {
  it('keeps its data and runs no migration twice when opened again', async () => {
    let runs = 0;
    const countRun: MigrationStep = async () => {
      runs += 1;
    };
    const first = await openSqlite([countRun]);
    await first.savePlayer(ben);

    const again = await openSqlite([countRun]);

    expect(await again.loadPlayers()).toEqual([ben]);
    expect(runs).toBe(1);
    expect(await mockHandle.getFirstAsync<{ user_version: number }>('PRAGMA user_version')).toEqual({ user_version: 1 });
  });

  it('leaves out a damaged game and notes it in the error log with its id', async () => {
    const db = await openSqlite();
    await db.saveGame(finished);
    await mockHandle.runAsync('INSERT INTO games (id, status, startedAt, data) VALUES (?, ?, ?, ?)', ['g-bad', 'running', 0, '{"id":']);

    const games = await db.loadGames();

    expect(games.map((g) => g.id)).toEqual([finished.id]);
    expect(recorded).toEqual([expect.objectContaining({ message: expect.stringMatching(/g-bad/) })]);
  });

  it('leaves out a record that reads as JSON but not as a game, keeps the good ones around it, and names the field without its value', async () => {
    const db = await openSqlite();
    const other = { ...finished, id: toGameId('g-2') };
    const insert = (id: string, data: string) =>
      mockHandle.runAsync('INSERT INTO games (id, status, startedAt, data) VALUES (?, ?, ?, ?)', [id, 'finished', 0, data]);
    await insert('g-1', JSON.stringify(finished));
    await insert('g-bad', JSON.stringify({ ...finished, id: 'g-bad', name: 'Secret name', rounds: [{ index: 1, scores: { [seatA]: 'Secret' } }] }));
    await insert('g-2', JSON.stringify(other));

    const games = await db.loadGames();

    expect(games.map((g) => g.id)).toEqual([finished.id, other.id]);
    expect(recorded).toEqual([
      expect.objectContaining({
        message: 'Unreadable game record g-bad skipped',
        cause: expect.objectContaining({ message: expect.stringMatching(/^rounds\[0\]\.scores(?!.*Secret)/) }),
      }),
    ]);
    expect(db.skippedRecordCount()).toBe(1);
  });

  it('leaves out a game holding a key this version does not read, counts it, and keeps its row as written through other saves', async () => {
    const db = await openSqlite();
    const newer = JSON.stringify({ ...finished, id: 'g-newer', rulesSnapshot: { ...QUICK_RULES, newRule: true } });
    await mockHandle.runAsync('INSERT INTO games (id, status, startedAt, data) VALUES (?, ?, ?, ?)', ['g-newer', 'finished', 0, newer]);
    await db.saveGame(finished);

    const games = await db.loadGames();

    expect(games.map((g) => g.id)).toEqual([finished.id]);
    expect(db.skippedRecordCount()).toBe(1);
    expect(recorded).toEqual([
      expect.objectContaining({
        message: 'Unreadable game record g-newer skipped',
        cause: expect.objectContaining({ message: 'rulesSnapshot.newRule: not a field this version knows' }),
      }),
    ]);
    expect(await mockHandle.getFirstAsync<{ data: string }>('SELECT data FROM games WHERE id = ?', ['g-newer'])).toEqual({ data: newer });
  });

  it('counts the records the loads left out', async () => {
    const db = await openSqlite();
    await mockHandle.runAsync('INSERT INTO games (id, status, startedAt, data) VALUES (?, ?, ?, ?)', ['g-bad', 'running', 0, '{"id":']);
    await db.loadGames();
    await db.loadGames();

    expect(db.skippedRecordCount()).toBe(2);
  });
});
