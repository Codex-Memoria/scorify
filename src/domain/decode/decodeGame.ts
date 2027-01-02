import { isTitleId } from '@/domain/awards/titleCatalog';
import { dealRecordOf } from './decodeDeal';
import { rulesOf } from './decodeRules';
import {
  at,
  decoded,
  field,
  fieldsOf,
  keyOf,
  listOf,
  oneOf,
  optional,
  read,
  readBoolean,
  readKey,
  readList,
  readMoment,
  readName,
  readNumber,
  readObject,
  readString,
  readWhole,
  recordOf,
  Refused,
} from './reader';
import type { Decoded, Fields } from './reader';
import { isColorChoice } from '@/domain/game/colors';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import type { ParticipantId } from '@/domain/game/ids';
import { MAX_PLAYERS } from '@/domain/game/playerRange';
import { sheetBoxes } from '@/domain/game/sheetLines';
import type {
  Dart,
  DartsVisit,
  EarnedTitle,
  EndReason,
  Game,
  GameRound,
  Member,
  MolkkyThrow,
  Participant,
  SheetEntries,
  YamsEntry,
} from '@/domain/game/types';
import { dealMisfitOf } from '@/domain/rulesets/belote/recordedDeal';
import { DARTS_PER_VISIT, isDart } from '@/domain/rulesets/darts/darts';
import { isYamsBox } from '@/domain/rulesets/yams/yams';
import { isObject, isString } from '@/lib/guards';

// Keyed by every member of the union, so adding an end reason without listing it here fails to compile.
const END_REASONS: Record<EndReason, true> = { target: true, lastStanding: true, maxRounds: true, final: true, finishOrder: true, manual: true };

// Safe integers: every calculator scores whole points, and a sum of them stays exact.
const isScoreRecord = (v: unknown): v is Record<string, number> => isObject(v) && Object.values(v).every(Number.isSafeInteger);
const readColor = read(isColorChoice, 'not a colour');
const readScores = read(isScoreRecord, 'not whole numbers by seat');
const readDart = read(isDart, 'not a dart on the board');

/** A game rebuilt from its known fields, without the titles this version does not know; or the refusal. */
export const decodeGame = (v: unknown): Decoded<Game> => decoded(gameOf, v);

/** A game rebuilt from its known fields; throws the refusal, for a record that encloses it. */
export const gameOf = (v: unknown): Game => recordOf(v, gameIn);

function gameIn(g: Fields): Game {
  const base = {
    id: field(g, 'id', (id) => toGameId(readString(id))),
    templateId: g.get('templateId') === null ? null : field(g, 'templateId', (id) => toTemplateId(readString(id))),
    ...optional(g, 'catalogId', readString),
    name: field(g, 'name', readString),
    rulesSnapshot: field(g, 'rulesSnapshot', rulesOf),
    participants: listOf(g, 'participants', participantOf),
    rounds: listOf(g, 'rounds', roundOf),
    ...optional(g, 'firstDealerId', (id) => toParticipantId(readString(id))),
    ...optional(g, 'firstDealerSeat', readWhole(0)),
    startedAt: field(g, 'startedAt', readMoment),
  };
  // Every version has finished a game with its end reason and time; one without them is damaged.
  const game: Game =
    field(g, 'status', oneOf('running', 'finished')) === 'running'
      ? { ...base, status: 'running' as const }
      : {
          ...base,
          status: 'finished' as const,
          endReason: field(g, 'endReason', keyOf(END_REASONS)),
          endedAt: field(g, 'endedAt', readMoment),
          ...optional(g, 'titles', (titles) => titlesOf(titles, new Set<string>(base.participants.map((p) => p.id)))),
        };
  checkConsistency(game);
  return game;
}

/** A seat is one member, or a team of at least one (teams.ts drops empty ones). */
function participantOf(v: unknown): Participant {
  return recordOf(v, (p): Participant => {
    const seat = { id: field(p, 'id', (id) => toParticipantId(readKey(id))), color: field(p, 'color', readColor) };
    const team = p.get('members');
    if (team === undefined || team === null) return { ...seat, ...memberIn(p) };
    const members = listOf(p, 'members', memberOf);
    if (members.length === 0) throw new Refused('an empty team', 'members');
    return { ...seat, members, ...optional(p, 'teamName', readString) };
  });
}

const memberOf = (v: unknown): Member => recordOf(v, memberIn);

/** A registered player or a guest, among the fields of `m`, which a solo seat shares; a member naming neither or both is refused. */
function memberIn(m: Fields): Member {
  const { playerId, guestName } = { ...optional(m, 'playerId', (id) => toPlayerId(readString(id))), ...optional(m, 'guestName', readName) };
  if (playerId !== undefined && guestName !== undefined) throw new Refused('names both a player and a guest');
  if (playerId !== undefined) return { playerId };
  if (guestName !== undefined) return { guestName };
  throw new Refused('names neither a player nor a guest');
}

function roundOf(v: unknown): GameRound {
  return recordOf(v, (r) => ({
    index: field(r, 'index', readNumber),
    scores: field(r, 'scores', readScores),
    ...optional(r, 'held', readNumber),
    ...optional(r, 'yams', yamsOf),
    ...optional(r, 'match', (m) => readList(m).map((set, i) => at(i, () => readScores(set)))),
    ...optional(r, 'molkky', molkkyThrowOf),
    ...optional(r, 'darts', dartsVisitOf),
    ...optional(r, 'deal', dealRecordOf),
    ...optional(r, 'sheet', sheetOf),
  }));
}

function sheetOf(v: unknown): SheetEntries {
  return Object.fromEntries(Object.entries(readObject(v)).map(([id, values]) => [id, at(id, () => readScores(values))]));
}

function yamsOf(v: unknown): Record<ParticipantId, YamsEntry> {
  const entries = Object.entries(readObject(v)).map(([id, e]): [string, YamsEntry] =>
    at(id, () => [
      id,
      recordOf(e, (entry) => ({
        box: field(entry, 'box', read(isYamsBox, 'not a Yams box')),
        points: field(entry, 'points', readNumber),
        ...optional(entry, 'isExtraYams', readBoolean),
      })),
    ])
  );
  return Object.fromEntries(entries);
}

function molkkyThrowOf(v: unknown): MolkkyThrow {
  return recordOf(v, (t) => ({ by: field(t, 'by', (id) => toParticipantId(readString(id))), pins: listOf(t, 'pins', readNumber) }));
}

function dartsVisitOf(v: unknown): DartsVisit {
  return recordOf(v, (t) => {
    const darts = listOf(t, 'darts', dartOf);
    if (darts.length > DARTS_PER_VISIT) throw new Refused(`more than ${DARTS_PER_VISIT} darts`, 'darts');
    return { by: field(t, 'by', (id) => toParticipantId(readString(id))), darts };
  });
}

/** A dart on the board, rebuilt from its two fields. */
const dartOf = (v: unknown): Dart => recordOf(v, (d) => readDart({ sector: d.get('sector'), ring: d.get('ring') }));

/**
 * The titles of the catalogue. An id this version does not know (given by a newer one, after an update
 * is rolled back) is dropped rather than refusing the game, and so is a nemesis title left without a
 * rival among `seats`: titles are cosmetic, the game's scores are not. For the same reason a key a
 * title holds that no reader takes is left out (decision 0034).
 */
function titlesOf(v: unknown, seats: ReadonlySet<string>): Record<ParticipantId, EarnedTitle> {
  const titles = Object.entries(readObject(v)).flatMap(([seatId, t]): [string, EarnedTitle][] =>
    at(seatId, () => {
      const title = fieldsOf(t);
      const value = optional(title, 'value', readNumber);
      const id = field(title, 'id', readString);
      const rival = rivalOf(title.get('rival'), seatId, seats);
      if (!isTitleId(id) || (id === 'nemesis' && rival === undefined)) return [];
      return [[seatId, { id, ...value, ...(rival === undefined ? {} : { rival }) }]];
    })
  );
  return Object.fromEntries(titles);
}

/** The seat a title is earned over, undefined unless `v` names another seat among `seats`. */
function rivalOf(v: unknown, seatId: string, seats: ReadonlySet<string>): ParticipantId | undefined {
  return isString(v) && v !== seatId && seats.has(v) ? toParticipantId(v) : undefined;
}

/**
 * Refuses a game whose seats screens could not look up: it has as many as a table takes, every seat id is unique, the ids it names
 * elsewhere are its own seats, its rounds are numbered 1, 2, 3… as rounds.ts keeps them, and a deal fits the
 * table. Whether a deal still gives its round's scores is not asked: scoring changes after a game was played
 * (decision 0040).
 */
function checkConsistency(game: Game): void {
  const seats = new Set<string>(game.participants.map((p) => p.id));
  if (game.participants.length < 1 || game.participants.length > MAX_PLAYERS) throw new Refused(`not from 1 to ${MAX_PLAYERS} seats`, 'participants');
  if (seats.size !== game.participants.length) throw new Refused('two seats share an id', 'participants');
  if (game.firstDealerId !== undefined) checkSeats(seats, [game.firstDealerId], 'firstDealerId');
  game.rounds.forEach((r, i) => {
    const path = `rounds[${i}]`;
    if (r.index !== i + 1) throw new Refused(`not round ${i + 1}`, `${path}.index`);
    checkSeats(seats, Object.keys(r.scores), `${path}.scores`);
    if (r.yams) checkSeats(seats, Object.keys(r.yams), `${path}.yams`);
    if (r.sheet) checkSheet(game, seats, r.sheet, `${path}.sheet`);
    r.match?.forEach((set, j) => checkSeats(seats, Object.keys(set), `${path}.match[${j}]`));
    if (r.molkky) checkSeats(seats, [r.molkky.by], `${path}.molkky.by`);
    if (r.darts) checkSeats(seats, [r.darts.by], `${path}.darts.by`);
    const misfit = r.deal && dealMisfitOf(game, r.deal);
    if (misfit) throw new Refused(misfit.reason, `${path}.${misfit.path}`);
  });
  if (game.status === 'finished' && game.titles) checkSeats(seats, Object.keys(game.titles), 'titles');
}

/** Refuses a sheet naming a seat or a box the game does not have. */
function checkSheet(game: Game, seats: ReadonlySet<string>, sheet: SheetEntries, path: string): void {
  checkSeats(seats, Object.keys(sheet), path);
  const boxes = new Set(sheetBoxes(game.rulesSnapshot.sheetLines ?? []).map((box) => box.id));
  const unknown = Object.values(sheet)
    .flatMap((values) => Object.keys(values))
    .find((id) => !boxes.has(id));
  if (unknown !== undefined) throw new Refused(`not a box of the sheet: ${unknown}`, path);
}

/** Refuses ids at `path` that are not seats of the game. */
function checkSeats(seats: ReadonlySet<string>, ids: Iterable<string>, path: string): void {
  for (const id of ids) if (!seats.has(id)) throw new Refused('names a seat not in the game', path);
}
