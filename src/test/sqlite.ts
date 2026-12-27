import { DatabaseSync } from 'node:sqlite';

type Param = string | number | null;

/** The part of expo-sqlite's database handle that src/platform/database.ts uses. */
export interface SqliteHandle {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T>(sql: string, params?: readonly Param[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params?: readonly Param[]): Promise<T[]>;
  runAsync(sql: string, params?: readonly Param[]): Promise<void>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

/**
 * expo-sqlite's withTransactionAsync over `exec`: a ROLLBACK that fails leaves the task's own error to
 * go up, as SQLite may already have rolled back.
 */
export function transactionOver(exec: (sql: string) => Promise<void>): SqliteHandle['withTransactionAsync'] {
  return async (task) => {
    try {
      await exec('BEGIN');
      await task();
      await exec('COMMIT');
    } catch (e) {
      // The task's error is the one that says what went wrong; expo-sqlite drops the rollback's too.
      await exec('ROLLBACK').catch(() => undefined);
      throw e;
    }
  };
}

/**
 * An in-memory SQLite database from Node's own driver, behind expo-sqlite's async API: the real
 * adapter runs its real SQL (schema, migrations, JSON columns, transactions) without a device.
 */
export function openNodeSqlite(): SqliteHandle {
  const db = new DatabaseSync(':memory:');
  return {
    async execAsync(sql) {
      db.exec(sql);
    },
    async getFirstAsync<T>(sql: string, params: readonly Param[] = []) {
      // node:sqlite returns plain row objects; the adapter names the shape it reads.
      return (db.prepare(sql).get(...params) as T | undefined) ?? null;
    },
    async getAllAsync<T>(sql: string, params: readonly Param[] = []) {
      return db.prepare(sql).all(...params) as T[];
    },
    async runAsync(sql, params = []) {
      db.prepare(sql).run(...params);
    },
    withTransactionAsync: transactionOver(async (sql) => db.exec(sql)),
  };
}
