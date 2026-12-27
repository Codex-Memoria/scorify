import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { NewerDatabaseError } from '@/domain/errors';
import { toPlayerId, toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameTemplate, Player } from '@/domain/game/types';
import type { MigrationStep } from '@/platform/database';
import { createDatabase } from '@/platform/database';
import type { SqliteHandle } from '@/test/sqlite';
import { openNodeSqlite, transactionOver } from '@/test/sqlite';

// The real adapter over Node's SQLite, for what the contract test does not reach: the schema of a new
// database, the migration steps it is given, and how failures are named.
let mockHandle: SqliteHandle;
let mockOpened = 0;
jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: async () => {
    mockOpened += 1;
    return mockHandle;
  },
}));

const recorded: unknown[] = [];
const ana: Player = { id: toPlayerId('p1'), name: 'Ana', avatar: 'superhero', createdAt: 0 };
const load = (migrations: readonly MigrationStep[] = []) => createDatabase({ record: (_kind, error) => recorded.push(error) }, migrations);

/** The steps a test hands in: each adds a column, the way a real schema change would. */
const addNickname: MigrationStep = async (db) => {
  await db.execAsync('ALTER TABLE players ADD COLUMN nickname TEXT');
};
const addBio: MigrationStep = async (db) => {
  await db.execAsync('ALTER TABLE players ADD COLUMN bio TEXT');
};

/** `handle`, refusing every statement that holds `sql`, as SQLite does once the disk is full. */
function refusing(handle: SqliteHandle, sql: string): SqliteHandle {
  const check = (statement: string) => {
    if (statement.includes(sql)) throw new Error('SQLITE_FULL');
  };
  const execAsync = async (statement: string) => {
    check(statement);
    return handle.execAsync(statement);
  };
  return {
    ...handle,
    execAsync,
    runAsync: async (statement, params) => {
      check(statement);
      return handle.runAsync(statement, params);
    },
    withTransactionAsync: transactionOver(execAsync),
  };
}

const columnsOf = async (table: string) => (await mockHandle.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`)).map((c) => c.name);
const versionOf = async () => (await mockHandle.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version;

beforeEach(() => {
  mockHandle = openNodeSqlite();
  mockOpened = 0;
  recorded.length = 0;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('database', () => {
  it('leaves out a player row that does not decode, keeps the valid ones around it, and notes it with its id', async () => {
    const db = load();
    await db.openDatabase();
    const insert = (id: string, avatar: string) =>
      mockHandle.runAsync('INSERT INTO players (id, name, avatar, createdAt) VALUES (?, ?, ?, ?)', [id, 'Name', avatar, 0]);
    await insert('p0', 'superhero');
    await insert('p1', 'zzz');
    await insert('p2', 'superhero');

    const players = await db.loadPlayers();

    expect(players.map((p) => p.id)).toEqual(['p0', 'p2']);
    expect(recorded).toEqual([expect.objectContaining({ message: 'Unreadable player record p1 skipped' })]);
    expect(db.skippedRecordCount()).toBe(1);
  });

  it('leaves out a template row that does not decode, keeps the valid ones around it, and notes it with its id', async () => {
    const db = load();
    await db.openDatabase();
    const template = (id: string): GameTemplate => ({ ...QUICK_RULES, id: toTemplateId(id), name: 'Skyjo', createdAt: 0 });
    await db.saveTemplate(template('t0'));
    await mockHandle.runAsync('INSERT INTO templates (id, data) VALUES (?, ?)', ['t1', JSON.stringify({ ...template('t1'), name: 42 })]);
    await db.saveTemplate(template('t2'));

    const templates = await db.loadTemplates();

    expect(templates.map((t) => t.id)).toEqual(['t0', 't2']);
    expect(recorded).toEqual([expect.objectContaining({ message: 'Unreadable template record t1 skipped' })]);
    expect(db.skippedRecordCount()).toBe(1);
  });

  it('switches the journal to WAL', async () => {
    const real = mockHandle;
    const statements: string[] = [];
    mockHandle = {
      ...real,
      execAsync: async (sql) => {
        statements.push(sql);

        return real.execAsync(sql);
      },
    };

    await load().openDatabase();

    expect(statements.some((sql) => sql.includes('journal_mode = WAL'))).toBe(true);
  });

  it('creates the current tables in a new database, at schema version 0', async () => {
    const db = load();
    await db.openDatabase();
    await db.savePlayer(ana);

    expect(await columnsOf('players')).toEqual(['id', 'name', 'avatar', 'createdAt']);
    expect(await db.loadPlayers()).toEqual([ana]);
    expect(await versionOf()).toBe(0);
  });

  it('applies the steps it is given in order, one schema version each, keeping the players', async () => {
    await mockHandle.execAsync(
      'CREATE TABLE players (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, avatar TEXT NOT NULL, createdAt INTEGER NOT NULL)'
    );
    await mockHandle.runAsync('INSERT INTO players (id, name, avatar, createdAt) VALUES (?, ?, ?, ?)', ['p1', 'Ana', 'superhero', 0]);

    const db = load([addNickname, addBio]);
    await db.openDatabase();

    expect(await columnsOf('players')).toEqual(['id', 'name', 'avatar', 'createdAt', 'nickname', 'bio']);
    expect(await db.loadPlayers()).toEqual([ana]);
    expect(await versionOf()).toBe(2);
  });

  it('applies only the steps after the version the database was left at', async () => {
    await load([addNickname]).openDatabase();
    const applied: string[] = [];
    const recordBio: MigrationStep = async (db) => {
      applied.push('bio');
      await addBio(db);
    };

    await load([addNickname, recordBio]).openDatabase();

    expect(applied).toEqual(['bio']);
    expect(await columnsOf('players')).toEqual(['id', 'name', 'avatar', 'createdAt', 'nickname', 'bio']);
    expect(await versionOf()).toBe(2);
  });

  it('refuses a database a newer version wrote before creating any table, and leaves its version as it was', async () => {
    const steps = [addNickname];
    await mockHandle.execAsync(`PRAGMA user_version = ${steps.length + 1}`);

    const opening = load(steps).openDatabase();

    await expect(opening).rejects.toBeInstanceOf(NewerDatabaseError);
    await expect(opening).rejects.toMatchObject({ message: `Database version ${steps.length + 1} is above the last known step ${steps.length}` });
    expect(await versionOf()).toBe(steps.length + 1);
    expect(await mockHandle.getAllAsync<{ name: string }>('SELECT name FROM sqlite_master')).toEqual([]);
  });

  it('refuses a query before the database is opened, naming it', async () => {
    await expect(load().loadGames()).rejects.toMatchObject({
      message: 'Loading games failed',
      cause: { message: 'Database used before it was opened' },
    });
  });

  it('opens the file once, and migrates on a retry after a migration that failed', async () => {
    const healthy = mockHandle;
    let full = true;
    // The disk is full for the first start only.
    mockHandle = {
      ...healthy,
      withTransactionAsync: (task) => (full ? Promise.reject(new Error('SQLITE_FULL')) : healthy.withTransactionAsync(task)),
    };
    const db = load([addNickname]);
    await expect(db.openDatabase()).rejects.toThrow('Migration 1 failed');

    full = false;
    await db.openDatabase();

    expect(mockOpened).toBe(1);
    expect(await versionOf()).toBe(1);
  });

  it('names the migration that failed, with SQLite’s error as its cause, and leaves the version as it was', async () => {
    mockHandle = refusing(mockHandle, 'ADD COLUMN');

    await expect(load([addNickname]).openDatabase()).rejects.toMatchObject({ message: 'Migration 1 failed', cause: { message: 'SQLITE_FULL' } });
    expect(await versionOf()).toBe(0);
  });

  it('names what a failed write was for, with SQLite’s error as its cause', async () => {
    mockHandle = refusing(mockHandle, 'INSERT OR REPLACE INTO players');
    const db = load();
    await db.openDatabase();

    await expect(db.savePlayer(ana)).rejects.toMatchObject({
      message: 'Saving player p1 failed',
      cause: { message: 'SQLITE_FULL' },
    });
  });

  it('names a transaction SQLite could not commit, with its error as the cause, and keeps none of its writes', async () => {
    mockHandle = refusing(mockHandle, 'COMMIT');
    const db = load();
    await db.openDatabase();

    await expect(db.runInTransaction((tx) => tx.savePlayer(ana))).rejects.toMatchObject({
      message: 'Transaction failed',
      cause: { message: 'SQLITE_FULL' },
    });
    expect(await db.loadPlayers()).toEqual([]);
  });

  it('hands the error of a failed task up as is, even when SQLite refuses to roll back', async () => {
    mockHandle = refusing(mockHandle, 'ROLLBACK');
    const db = load();
    await db.openDatabase();
    const refused = new Error('nameTaken');

    await expect(
      db.runInTransaction(async () => {
        throw refused;
      })
    ).rejects.toBe(refused);
  });
});
