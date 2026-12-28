import type { EpochMs } from '@/lib/epoch';
import { gameOf } from '@/domain/decode/decodeGame';
import { playerOf } from '@/domain/decode/decodePlayer';
import { templateOf } from '@/domain/decode/decodeTemplate';
import { decoded, field, listOf, oneOf, parseJson, readMoment, readWhole, recordOf } from '@/domain/decode/reader';
import { isNumber, isObject } from '@/lib/guards';
import type { PlayerId, TemplateId } from '@/domain/game/ids';
import type { Game, GameTemplate, Member, Participant, Player } from '@/domain/game/types';
import { nameKey } from '@/domain/game/playerNames';

/**
 * The backup layout's version, raised with every field a record gains (decision 0034). A newer file is refused; an older
 * one is read when it holds only fields this version knows.
 */
export const BACKUP_VERSION = 7;

/** A larger file is refused unread. A four-player game takes 2 kB for ten typed rounds and 22 kB for darts of twenty visits each: this holds some 3,000 of the heaviest. */
export const MAX_BACKUP_BYTES = 64 * 1024 * 1024;

/** A Scorify backup file: players, saved games and games, with the file's version and export time. */
export interface Backup {
  readonly app: 'scorify';
  readonly version: number;
  readonly exportedAt: EpochMs;
  readonly players: readonly Player[];
  readonly templates: readonly GameTemplate[];
  readonly games: readonly Game[];
}

/** How many players, saved games and games a backup holds, and when it was exported. */
export interface BackupSummary {
  readonly players: number;
  readonly templates: number;
  readonly games: number;
  readonly exportedAt: EpochMs;
}

/** The app data a backup carries and an import writes, without the file's stamp. */
export type BackupData = Omit<Backup, 'app' | 'version' | 'exportedAt'>;

/** Why a backup file is refused: too large, not JSON, not from this app, from a newer version, or with an unreadable record. */
export type BackupError = 'tooLarge' | 'notJson' | 'notABackup' | 'newerVersion' | 'invalid';

/** How an import treats the phone's data: replaced by the file's, or kept with the file's added on top. */
export type ImportMode = 'replace' | 'merge';

/** A backup file read back: its content, or why it was refused; an unreadable record comes with the field at fault. */
export type ParsedBackup =
  | { readonly ok: true; readonly backup: Backup }
  | { readonly ok: false; readonly error: Exclude<BackupError, 'invalid'> }
  | { readonly ok: false; readonly error: 'invalid'; readonly cause: Error };

/** The backup of `data`. */
export function createBackup(data: BackupData, nowMs: EpochMs): Backup {
  return {
    app: 'scorify',
    version: BACKUP_VERSION,
    exportedAt: nowMs,
    ...data,
  };
}

/**
 * Why data cannot be written though each record is whole: an id twice in a list, which the database
 * would keep once and the store twice, a player name empty or taken twice, or a player seated twice
 * in one game. Checked on a file before it is offered, and on the result of a merge before it is written.
 */
export function dataInconsistency({ players, templates, games }: Readonly<Pick<BackupData, 'players' | 'templates' | 'games'>>): Error | undefined {
  for (const [name, items] of [
    ['players', players],
    ['templates', templates],
    ['games', games],
  ] as const) {
    const id = repeatedId(items);
    if (id !== undefined) return new Error(`Backup ${name} hold id ${id} twice`);
  }
  // The name itself stays out of the message: the error log never holds a player's name.
  if (badName(players) !== undefined) return new Error('Backup players hold a name twice, or an empty one');
  for (const game of games) {
    const seated = seatedPlayers(game);
    if (new Set(seated).size !== seated.length) return new Error(`Backup game ${game.id} seats a player twice`);
  }
  return undefined;
}

/** The first id `items` hold twice, if any. */
function repeatedId(items: readonly { readonly id: string }[]): string | undefined {
  const seen = new Set<string>();
  for (const { id } of items) {
    if (seen.has(id)) return id;
    seen.add(id);
  }
  return undefined;
}

/** The players a game seats, team members included. */
const seatedPlayers = (game: Readonly<Game>): PlayerId[] =>
  game.participants.flatMap((p) => (p.members ?? [p]).flatMap((m) => (m.playerId ? [m.playerId] : [])));

/** The first name `players` hold twice or empty, as names are compared (nameKey). */
function badName(players: readonly Player[]): string | undefined {
  const seen = new Set<string>();
  for (const { name } of players) {
    const key = nameKey(name);
    if (key === '' || seen.has(key)) return name;
    seen.add(key);
  }
  return undefined;
}

/** Reads a backup file's text, refusing anything that is not a Scorify backup this version can read. */
export function parseBackup(text: string): ParsedBackup {
  const json = parseJson(text);
  if (!json.ok) return { ok: false, error: 'notJson' };
  const file = json.value;
  if (!isObject(file) || file.app !== 'scorify') return { ok: false, error: 'notABackup' };
  // Told before anything else: a newer file may well hold what this version cannot read.
  if (isNumber(file.version) && file.version > BACKUP_VERSION) return { ok: false, error: 'newerVersion' };
  const read = decoded(backupOf, file);
  if (!read.ok) return { ok: false, error: 'invalid', cause: read.error };
  const inconsistent = dataInconsistency(read.value);

  return inconsistent ? { ok: false, error: 'invalid', cause: inconsistent } : { ok: true, backup: read.value };
}

/** The backup rebuilt whole or refused: importing half of one would silently lose games. */
const backupOf = (v: unknown): Backup =>
  recordOf(v, (file) => ({
    app: field(file, 'app', oneOf('scorify')),
    version: field(file, 'version', readWhole(1)),
    exportedAt: field(file, 'exportedAt', readMoment),
    players: listOf(file, 'players', playerOf),
    templates: listOf(file, 'templates', templateOf),
    games: listOf(file, 'games', gameOf),
  }));

/**
 * The data after an import. Replace drops what is on the phone; merge keeps it and adds what the
 * file has on top. When merging, what is already on the phone is left as is: the same id, else a
 * player with the same name or a saved game added from the same catalogue entry. The file's games then
 * point at those, and a player added under a name already taken is numbered apart. What is kept
 * from the phone comes back as the same objects. A phone's player whom the file seats without holding them, deleted
 * on the other phone, matches no name: a game could seat them beside the player of that name.
 */
export function applyBackup(current: BackupData, backup: Backup, mode: ImportMode): BackupData {
  if (mode === 'replace') {
    const { players, templates, games } = backup;
    return { players, templates, games };
  }
  const inFile = new Set(backup.players.map((p) => p.id));
  const seatedOnly = new Set(backup.games.flatMap(seatedPlayers).filter((id) => !inFile.has(id)));
  const players = mergeInto(current.players, backup.players, (p) => (seatedOnly.has(p.id) ? undefined : nameKey(p.name)));
  const playerItems = apartNames(players.items, current.players.length);
  const templates = mergeInto(current.templates, backup.templates, (t) => t.catalogId || undefined);
  const games = mergeInto(
    current.games,
    backup.games.map((g) => remapGame(g, players.ids, templates.ids)),
    () => undefined
  );
  return {
    players: playerItems,
    templates: templates.items,
    games: games.items,
  };
}

/**
 * The phone's items followed by the file's items to add, and where each file id points on the phone. An
 * item matches the phone's record of the same id first, whatever either is called; only then one of the phone's records
 * still unmatched by `keyOf` (the same player under another id, from another phone). Matching by id
 * first keeps a key match from taking a record another file item has by id, which would leave that
 * item added under an id the phone already uses.
 */
function mergeInto<T extends { readonly id: string }>(current: readonly T[], incoming: readonly T[], keyOf: (item: T) => string | undefined) {
  const phoneIds = new Set(current.map((c) => c.id));
  const ids = new Map<T['id'], T['id']>();
  for (const item of incoming) if (phoneIds.has(item.id)) ids.set(item.id, item.id);
  const free = new Map<string, T>();
  for (const c of current) {
    const key = keyOf(c);
    if (key !== undefined && !ids.has(c.id) && !free.has(key)) free.set(key, c);
  }
  const added: T[] = [];
  for (const item of incoming) {
    if (ids.has(item.id)) continue;
    const key = keyOf(item);
    const match = key === undefined ? undefined : free.get(key);
    if (key === undefined || match === undefined) {
      added.push(item);
      continue;
    }
    ids.set(item.id, match.id);
    // A phone record stands for one file item: two of the file would otherwise both point at it.
    free.delete(key);
  }
  return { items: [...current, ...added], ids };
}

/**
 * `players` with each added one named apart from those before it: a name already taken, by a player
 * of the phone matched to another of the file, gets the first free number, « Alice 2 ».
 */
function apartNames(players: readonly Player[], kept: number): Player[] {
  const taken = new Set(players.slice(0, kept).map((p) => nameKey(p.name)));
  return players.map((p, i) => {
    if (i < kept) return p;
    let name = p.name.trim();
    for (let n = 2; taken.has(nameKey(name)); n++) name = `${p.name.trim()} ${n}`;
    taken.add(nameKey(name));
    return name === p.name ? p : { ...p, name };
  });
}

/** A game from the file, pointing at the phone's players and saved games where they matched. */
function remapGame(game: Game, playerIds: ReadonlyMap<PlayerId, PlayerId>, templateIds: ReadonlyMap<TemplateId, TemplateId>): Game {
  const player = (id: PlayerId): PlayerId => playerIds.get(id) ?? id;
  const member = (m: Member): Member => (m.playerId ? { playerId: player(m.playerId) } : m);
  const seat = (p: Participant): Participant => {
    if (p.members) return { ...p, members: p.members.map(member) };
    return p.playerId ? { ...p, playerId: player(p.playerId) } : p;
  };
  return { ...game, templateId: game.templateId && (templateIds.get(game.templateId) ?? game.templateId), participants: game.participants.map(seat) };
}

/** Items of `next` that `before` does not hold as the same object: what an import has to write. */
export function changedItems<T extends { id: string }>(next: readonly T[], before: readonly T[]): T[] {
  const kept = new Map(before.map((item) => [item.id, item]));
  return next.filter((item) => kept.get(item.id) !== item);
}

/** What an import would bring, for the confirmation screen. */
export function backupSummary(backup: Backup): BackupSummary {
  return { players: backup.players.length, templates: backup.templates.length, games: backup.games.length, exportedAt: backup.exportedAt };
}
