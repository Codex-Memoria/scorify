import * as SQLite from 'expo-sqlite';
import type { Decoded, JsonResult } from '@/domain/decode/reader';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodePlayer } from '@/domain/decode/decodePlayer';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { parseJson } from '@/domain/decode/reader';
import { NewerDatabaseError } from '@/domain/errors';
import type { Game, GameTemplate, Player } from '@/domain/game/types';
import { withContext } from '@/lib/errorContext';
import { createQueue } from '@/lib/queue';
import type { AppDatabase, ErrorLog, TransactionWrites } from '@/services/ports';

const DB_NAME = 'scorify.db';

/** The tables of a new database, at schema version 0; later changes are migration steps. */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    createdAt INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY NOT NULL,
    data TEXT NOT NULL
  );

  -- Participants, rounds and the rules snapshot are stored as JSON: a game is always read whole.
  CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY NOT NULL,
    status TEXT NOT NULL,
    startedAt INTEGER NOT NULL,
    data TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;

/**
 * A schema change after the first release. Steps are applied in order and recorded in `PRAGMA user_version`:
 * append one for each change, never edit or reorder the ones already shipped.
 */
export type MigrationStep = (db: SQLite.SQLiteDatabase) => Promise<void>;

/** The schema version `db` was left at, refused when it is above the last known step (decision 0034). */
async function schemaVersionOf(db: SQLite.SQLiteDatabase, steps: readonly MigrationStep[]): Promise<number> {
  const row = await withContext('Reading the database version', () => db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'));
  const version = row?.user_version ?? 0;
  if (version > steps.length) throw new NewerDatabaseError(version, steps.length);
  return version;
}

async function migrate(db: SQLite.SQLiteDatabase, steps: readonly MigrationStep[], done: number): Promise<void> {
  for (const [k, step] of steps.slice(done).entries()) {
    const version = done + k + 1;
    await withContext(`Migration ${version}`, () =>
      db.withTransactionAsync(async () => {
        await step(db);
        // PRAGMA does not take bound parameters; the value is a trusted integer.
        await db.execAsync(`PRAGMA user_version = ${version}`);
      })
    );
  }
}

/** A decoder of stored rows: it keeps the records that decode, notes a damaged one in `errors` with its id and counts it with `onSkipped`. */
function rowDecoder(errors: Pick<ErrorLog, 'record'>, onSkipped: () => void) {
  return <T>(table: string, rows: readonly { id: string; json: JsonResult }[], decode: (v: unknown) => Decoded<T>): T[] => {
    const items: T[] = [];
    for (const { id, json } of rows) {
      const item = json.ok ? decode(json.value) : json;
      if (item.ok) items.push(item.value);
      else {
        onSkipped();
        errors.record('error', new Error(`Unreadable ${table} record ${id} skipped`, { cause: item.error }));
      }
    }
    return items;
  };
}

/** The writes over `db`, each named by what it was for when it fails. */
function writesOver(db: () => SQLite.SQLiteDatabase): TransactionWrites {
  return {
    async setMeta(key, value) {
      await withContext(`Writing ${key}`, () => db().runAsync('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', [key, value]));
    },
    async savePlayer(p) {
      await withContext(`Saving player ${p.id}`, () =>
        db().runAsync('INSERT OR REPLACE INTO players (id, name, avatar, createdAt) VALUES (?, ?, ?, ?)', [p.id, p.name, p.avatar, p.createdAt])
      );
    },
    async deletePlayer(id) {
      await withContext(`Deleting player ${id}`, () => db().runAsync('DELETE FROM players WHERE id = ?', [id]));
    },
    async saveTemplate(t) {
      await withContext(`Saving template ${t.id}`, () =>
        db().runAsync('INSERT OR REPLACE INTO templates (id, data) VALUES (?, ?)', [t.id, JSON.stringify(t)])
      );
    },
    async deleteTemplate(id) {
      await withContext(`Deleting template ${id}`, () => db().runAsync('DELETE FROM templates WHERE id = ?', [id]));
    },
    async saveGame(g) {
      await withContext(`Saving game ${g.id}`, () =>
        db().runAsync('INSERT OR REPLACE INTO games (id, status, startedAt, data) VALUES (?, ?, ?, ?)', [
          g.id,
          g.status,
          g.startedAt,
          JSON.stringify(g),
        ])
      );
    },
    async deleteGame(id) {
      await withContext(`Deleting game ${id}`, () => db().runAsync('DELETE FROM games WHERE id = ?', [id]));
    },
    async deleteAllRecords() {
      await withContext('Deleting all records', () => db().execAsync('DELETE FROM players; DELETE FROM templates; DELETE FROM games;'));
    },
  };
}

/** Runs `task` in a transaction over `db`; the task's own error goes up as is, what SQLite refuses (BEGIN, COMMIT) is named. */
async function inTransaction(db: SQLite.SQLiteDatabase, task: () => Promise<void>): Promise<void> {
  const failures = new Set<unknown>();
  try {
    await db.withTransactionAsync(() =>
      task().catch((e: unknown) => {
        failures.add(e);
        throw e;
      })
    );
  } catch (e) {
    if (failures.has(e)) throw e;
    throw new Error('Transaction failed', { cause: e });
  }
}

/**
 * The app's SQLite database. The handle is opened by `openDatabase`, which the app awaits before any
 * other call; a damaged record is left out of a load and noted in `errors`. Writes and transactions
 * run one at a time: expo-sqlite would let a write made during a transaction join it. `migrations`
 * are the schema changes made after `SCHEMA`, given by the composition root.
 */
export function createDatabase(errors: Pick<ErrorLog, 'record'>, migrations: readonly MigrationStep[]): AppDatabase {
  let handle: SQLite.SQLiteDatabase | undefined;
  const db = (): SQLite.SQLiteDatabase => {
    if (!handle) throw new Error('Database used before it was opened');
    return handle;
  };
  const writes = writesOver(db);
  const queued = createQueue();
  let skippedRecords = 0;
  const decodeRows = rowDecoder(errors, () => {
    skippedRecords += 1;
  });
  return {
    async openDatabase() {
      // The handle is kept once opened: a start retried after a failed preparation, migration or load
      // reuses it rather than hold the file open twice.
      handle ??= await withContext('Opening the database', () => SQLite.openDatabaseAsync(DB_NAME));
      const opened = handle;
      // Before the preparation: its WAL switch and CREATE TABLE would already write to a newer database.
      const version = await schemaVersionOf(opened, migrations);
      await withContext('Preparing the database', async () => {
        await opened.execAsync('PRAGMA journal_mode = WAL;');
        await opened.execAsync(SCHEMA);
      });
      await migrate(opened, migrations, version);
    },

    async getMeta(key: string): Promise<string | null> {
      const row = await withContext(`Reading ${key}`, () => db().getFirstAsync<{ value: string }>('SELECT value FROM meta WHERE key = ?', [key]));
      return row?.value ?? null;
    },

    async loadPlayers(): Promise<Player[]> {
      const rows = await withContext('Loading players', () => db().getAllAsync<{ id: string }>('SELECT id, name, avatar, createdAt FROM players'));
      return decodeRows(
        'player',
        rows.map((p) => ({ id: p.id, json: { ok: true, value: p } })),
        decodePlayer
      );
    },

    async loadTemplates(): Promise<GameTemplate[]> {
      const rows = await withContext('Loading templates', () => db().getAllAsync<{ id: string; data: string }>('SELECT id, data FROM templates'));
      return decodeRows(
        'template',
        rows.map((r) => ({ id: r.id, json: parseJson(r.data) })),
        decodeTemplate
      );
    },

    async loadGames(): Promise<Game[]> {
      const rows = await withContext('Loading games', () => db().getAllAsync<{ id: string; data: string }>('SELECT id, data FROM games'));
      return decodeRows(
        'game',
        rows.map((r) => ({ id: r.id, json: parseJson(r.data) })),
        decodeGame
      );
    },

    skippedRecordCount: () => skippedRecords,
    setMeta: (key, value) => queued(() => writes.setMeta(key, value)),
    savePlayer: (p) => queued(() => writes.savePlayer(p)),
    deletePlayer: (id) => queued(() => writes.deletePlayer(id)),
    saveTemplate: (t) => queued(() => writes.saveTemplate(t)),
    deleteTemplate: (id) => queued(() => writes.deleteTemplate(id)),
    saveGame: (g) => queued(() => writes.saveGame(g)),
    deleteGame: (id) => queued(() => writes.deleteGame(id)),
    deleteAllRecords: () => queued(() => writes.deleteAllRecords()),
    runInTransaction: (task) => queued(() => inTransaction(db(), () => task(writes))),
  };
}
