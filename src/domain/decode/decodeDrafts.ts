import {
  at,
  decodeStored,
  field,
  fieldsOf,
  listOf,
  oneOf,
  optional,
  read,
  readBoolean,
  readList,
  readObject,
  readString,
  readWhole,
  Refused,
} from './reader';
import type { Decoded } from './reader';
import type { ParticipantId } from '@/domain/game/ids';
import { MAX_TYPED_LENGTH, UNTYPED_SCORE } from '@/domain/game/typedRound';
import type { TypedRound } from '@/domain/game/typedRound';
import type { TypedSheet } from '@/domain/game/typedSheet';
import type { FinishOrder } from '@/domain/rulesets/finishOrder/finishOrder';
import type { BabyfootDraft, BabyfootEvent } from '@/domain/rulesets/match/babyfoot';
import type { MatchDraft } from '@/domain/rulesets/match/match';
import type { WaitingPresses } from '@/domain/rulesets/match/perPoint';
import { isNumber, isString } from '@/lib/guards';

/** Entries under way, kept in the key-value storage. They are never rewritten whole, so their unknown keys are left free (decision 0034). */

/** The reader of a seat among `ids`, or the record is refused. */
const seatReader = (ids: readonly ParticipantId[]): ((v: unknown) => ParticipantId) =>
  read((id): id is ParticipantId => isString(id) && ids.some((seat) => seat === id), 'not a seat of the game');

/** A draft read back from storage, if it is whole and only names these participants; or why it is not. */
export function decodeMatchDraft(raw: string, ids: readonly ParticipantId[]): Decoded<MatchDraft> {
  const readSeat = seatReader(ids);
  return decodeStored(raw, 'Match draft', (v) => {
    const d = fieldsOf(v);
    return {
      points: listOf(d, 'points', readSeat),
      length: field(d, 'length', readWhole(1)),
      ...optional(d, 'firstServerId', readSeat),
    };
  });
}

/** A baby-foot draft read back from storage, if it is whole and only names these participants; or why it is not. */
export function decodeBabyfootDraft(raw: string, ids: readonly ParticipantId[]): Decoded<BabyfootDraft> {
  const readSeat = seatReader(ids);
  const readEvent = (v: unknown): BabyfootEvent => {
    const e = fieldsOf(v);
    return { kind: field(e, 'kind', oneOf('goal', 'demi', 'gamelle')), side: field(e, 'side', readSeat) };
  };
  return decodeStored(raw, 'Baby-foot draft', (v) => {
    const d = fieldsOf(v);
    return { events: listOf(d, 'events', readEvent), length: field(d, 'length', readWhole(1)) };
  });
}

/** The finish order kept for a game, if it places only seats of `ids`, each once, in groups that hold a seat at least; or why it is not. */
export function decodeFinishOrder(raw: string, ids: readonly ParticipantId[]): Decoded<FinishOrder> {
  const readSeat = seatReader(ids);
  const readGroup = (group: unknown): ParticipantId[] => {
    const seats = readList(group).map((id, i) => at(i, () => readSeat(id)));
    if (seats.length === 0) throw new Refused('not a group of seats');
    return seats;
  };
  return decodeStored(raw, 'Finish order', (v) => {
    const order = listOf(fieldsOf(v), 'order', readGroup);
    if (new Set(order.flat()).size !== order.flat().length) throw new Refused('places a seat twice');
    return order;
  });
}

/** The presses waiting at a counter, or why they are not whole presses on one of its seats `ids`. */
export function decodeWaitingPresses(raw: string, ids: readonly ParticipantId[]): Decoded<WaitingPresses> {
  return decodeStored(raw, 'Waiting points', (v) => {
    const waiting = fieldsOf(v);
    return { seat: field(waiting, 'seat', seatReader(ids)), presses: field(waiting, 'presses', readPresses) };
  });
}

const readPresses = read((v): v is number => isNumber(v) && Number.isInteger(v) && v !== 0, 'not a number of presses');

const readTyped = read((v): v is string => isString(v) && v.length <= MAX_TYPED_LENGTH, 'not a typed score');

const readTypedOrUntyped = (v: unknown): string => (v === undefined ? UNTYPED_SCORE : readTyped(v));

/**
 * The scores kept for a round, or why they are not scores. Seats change while a draft is kept: a seat of
 * `ids` the draft does not hold starts at zero, and an entered seat that is not in `ids` is left out.
 */
export function decodeTypedRound(raw: string, ids: readonly ParticipantId[]): Decoded<TypedRound> {
  return decodeStored(raw, 'Typed round', (v) => {
    const d = fieldsOf(v);
    const values = field(d, 'values', fieldsOf);
    return {
      roundNumber: field(d, 'roundNumber', readWhole(1)),
      editing: field(d, 'editing', readBoolean),
      values: Object.fromEntries(ids.map((id) => [id, at('values', () => field(values, id, readTypedOrUntyped))])),
      entered: listOf(d, 'entered', readString).filter((id): id is ParticipantId => ids.some((seat) => seat === id)),
    };
  });
}

/** The end-of-game sheet kept for the seats `ids`, or why it is not one; a box of another seat is dropped. */
export function decodeTypedSheet(raw: string, ids: readonly ParticipantId[]): Decoded<TypedSheet> {
  return decodeStored(raw, 'Typed sheet', (v) => {
    const d = fieldsOf(v);
    const texts = field(d, 'texts', fieldsOf);
    const seats = ids.flatMap((id) => {
      const boxes = texts.get(id);
      return boxes === undefined ? [] : [[id, at('texts', () => typedBoxesOf(boxes))] as const];
    });
    return { editing: field(d, 'editing', readBoolean), texts: Object.fromEntries(seats) };
  });
}

function typedBoxesOf(v: unknown): Record<string, string> {
  return Object.fromEntries(Object.entries(readObject(v)).map(([line, text]) => [line, at(line, () => readTyped(text))]));
}
