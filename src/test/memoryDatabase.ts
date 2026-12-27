import { AsyncLocalStorage } from 'node:async_hooks';
import type { Decoded } from '@/domain/decode/reader';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodePlayer } from '@/domain/decode/decodePlayer';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import type { Game } from '@/domain/game/types';
import { dealProblemOf } from '@/domain/rulesets/belote/recordedDeal';
import { createQueue } from '@/lib/queue';
import type { AppDatabase, TransactionWrites } from '@/services/ports';

/**
 * In-memory stand-in for src/platform/database.ts: skips damaged records, rolls back a throwing transaction, and refuses a save
 * that would not read back through decode.ts (decision 0034). A replaced record keeps its place on load, where SQLite moves it last.
 */
export interface MemoryDatabase extends AppDatabase {
  readonly tables: {
    meta: Map<string, string>;
    players: Map<string, unknown>;
    templates: Map<string, string>;
    games: Map<string, string>;
  };
  /**
   * The writes themselves, which a transaction makes directly and the database's own writes queue
   * for; a test replaces one to make the disk refuse it, inside a transaction or not.
   */
  readonly writes: TransactionWrites;
  /** A stored game or template, parsed, for assertions. */
  stored(table: 'games' | 'templates', id: string): unknown;
  newId(): string;
}

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    // Damaged text decodes to nothing, as in the real database.
    return null;
  }
};

/** Fails the save of `record` when, stored as JSON, it would not read back through `decode`. */
function checkReadsBack<T>(record: T, decode: (v: unknown) => Decoded<T>, table: string): void {
  const back = decode(JSON.parse(JSON.stringify(record)));
  if (!back.ok) throw new Error(`The app saved a ${table} record it cannot read back`, { cause: back.error });
}

/**
 * Fails the save that makes a game whose deals all gave their scores keep one that does not: the app writes what its
 * scoring gives. A game not stored yet comes from a backup, and one stored with such a deal was played before the
 * scoring changed: both keep what they were played with (decision 0040).
 */
function checkDealsHold(game: Game, stored: string | undefined): void {
  const before = stored === undefined ? undefined : decodeGame(parse(stored));
  if (!before?.ok || before.value.rounds.some((round) => dealProblemOf(before.value, round))) return;
  for (const round of game.rounds) {
    const problem = dealProblemOf(game, round);
    if (problem) throw new Error(`The app saved round ${round.index} of a game with a deal that does not hold`, { cause: problem });
  }
}

function restore<V>(table: Map<string, V>, rows: ReadonlyMap<string, V>): void {
  table.clear();
  for (const [k, v] of rows) table.set(k, v);
}

/** An empty database, marked as seeded so the demo data stays out unless `meta` says otherwise. */
export function createMemoryDatabase(meta: Record<string, string> = { seeded: '1' }): MemoryDatabase {
  const tables: MemoryDatabase['tables'] = { meta: new Map(), players: new Map(), templates: new Map(), games: new Map() };
  let ids = 0;
  let skipped = 0;
  const keep = <T>(items: readonly Decoded<T>[]): T[] =>
    items.flatMap((x) => {
      if (!x.ok) skipped += 1;
      return x.ok ? [x.value] : [];
    });

  for (const [k, v] of Object.entries(meta)) tables.meta.set(k, v);

  const writes: TransactionWrites = {
    setMeta: async (key, value) => void tables.meta.set(key, value),
    savePlayer: async (p) => {
      checkReadsBack(p, decodePlayer, 'player');
      tables.players.set(p.id, { ...p });
    },
    deletePlayer: async (id) => void tables.players.delete(id),
    saveTemplate: async (t) => {
      checkReadsBack(t, decodeTemplate, 'template');
      tables.templates.set(t.id, JSON.stringify(t));
    },
    deleteTemplate: async (id) => void tables.templates.delete(id),
    saveGame: async (g) => {
      checkReadsBack(g, decodeGame, 'game');
      checkDealsHold(g, tables.games.get(g.id));
      tables.games.set(g.id, JSON.stringify(g));
    },
    deleteGame: async (id) => void tables.games.delete(id),
    deleteAllRecords: async () => {
      tables.players.clear();
      tables.templates.clear();
      tables.games.clear();
    },
  };
  // Like the real one, writes and transactions run one at a time, so a rollback never undoes a write made beside it.
  const queue = createQueue();
  /** Set within a transaction's task, and the calls it makes. */
  const inTask = new AsyncLocalStorage<true>();
  const queued = (write: () => Promise<void>): Promise<void> => {
    if (inTask.getStore()) throw new Error('A transaction writes through tx: a write through the database would wait for it for ever');
    return queue(write);
  };

  const runInTransaction = async (task: (tx: TransactionWrites) => Promise<void>) => {
    const before = {
      meta: new Map(tables.meta),
      players: new Map(tables.players),
      templates: new Map(tables.templates),
      games: new Map(tables.games),
    };
    try {
      await inTask.run(true, () => task(writes));
    } catch (e) {
      restore(tables.meta, before.meta);
      restore(tables.players, before.players);
      restore(tables.templates, before.templates);
      restore(tables.games, before.games);
      throw e;
    }
  };

  return {
    tables,
    writes,
    stored: (table, id) => {
      const text = tables[table].get(id);
      return text === undefined ? undefined : JSON.parse(text);
    },
    newId: () => `id${++ids}`,
    openDatabase: async () => {},
    getMeta: async (key) => tables.meta.get(key) ?? null,
    setMeta: (key, value) => queued(() => writes.setMeta(key, value)),
    skippedRecordCount: () => skipped,
    loadPlayers: async () => keep([...tables.players.values()].map(decodePlayer)),
    savePlayer: (p) => queued(() => writes.savePlayer(p)),
    deletePlayer: (id) => queued(() => writes.deletePlayer(id)),
    loadTemplates: async () => keep([...tables.templates.values()].map((t) => decodeTemplate(parse(t)))),
    saveTemplate: (t) => queued(() => writes.saveTemplate(t)),
    deleteTemplate: (id) => queued(() => writes.deleteTemplate(id)),
    loadGames: async () => keep([...tables.games.values()].map((g) => decodeGame(parse(g)))),
    saveGame: (g) => queued(() => writes.saveGame(g)),
    deleteGame: (id) => queued(() => writes.deleteGame(id)),
    deleteAllRecords: () => queued(() => writes.deleteAllRecords()),
    runInTransaction: (task) => queue(() => runInTransaction(task)),
  };
}
