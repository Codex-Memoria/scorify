import { describe, expect, it } from '@jest/globals';
import type { Decoded } from '@/domain/decode/reader';
import {
  decodeBabyfootDraft,
  decodeFinishOrder,
  decodeMatchDraft,
  decodeTypedRound,
  decodeTypedSheet,
  decodeWaitingPresses,
} from '@/domain/decode/decodeDrafts';
import { toParticipantId } from '@/domain/game/ids';

/** The refusal's message, or null for a draft that decodes. */
const refusal = (decoded: Decoded<unknown>): string | null => (decoded.ok ? null : decoded.error.message);

describe('match drafts', () => {
  it('reads back a whole draft, and refuses a damaged or foreign one with the reason', () => {
    const ids = [toParticipantId('a'), toParticipantId('b')];
    const draft = { points: ['a', 'b'], length: 5, firstServerId: 'b' };
    expect(decodeMatchDraft(JSON.stringify(draft), ids)).toEqual({ ok: true, value: draft });
    expect(decodeMatchDraft('{', ids)).toEqual({ ok: false, error: expect.objectContaining({ cause: expect.any(SyntaxError) }) });
    expect(refusal(decodeMatchDraft(JSON.stringify({ ...draft, points: ['a', 'z'] }), ids))).toBe('points[1]: not a seat of the game');
    expect(refusal(decodeMatchDraft(JSON.stringify({ points: [], length: 0 }), ids))).toBe('length: not a whole number of at least 1');
  });

  it('reads a server written as null as left out, and keeps only the fields it knows', () => {
    const ids = [toParticipantId('a')];
    const written = JSON.stringify({ points: ['a'], length: 3, firstServerId: null, extra: true });

    expect(decodeMatchDraft(written, ids)).toStrictEqual({ ok: true, value: { points: ['a'], length: 3 } });
  });
});

describe('baby-foot drafts', () => {
  const ids = ['a', 'b'].map(toParticipantId);
  const events = [
    { kind: 'goal', side: 'a' },
    { kind: 'demi', side: 'b' },
    { kind: 'gamelle', side: 'a' },
  ];

  it('reads back the events of a draft', () => {
    expect(decodeBabyfootDraft(JSON.stringify({ events, length: 10 }), ids)).toEqual({ ok: true, value: { events, length: 10 } });
  });

  it('refuses an unknown kind, a foreign side and a length below 1 with the reason', () => {
    const refused = (draft: object) => refusal(decodeBabyfootDraft(JSON.stringify(draft), ids));

    expect(refused({ events: [{ kind: 'own-goal', side: 'a' }], length: 5 })).toBe('events[0].kind: not one of goal, demi, gamelle');
    expect(refused({ events: [{ kind: 'goal', side: 'z' }], length: 5 })).toBe('events[0].side: not a seat of the game');
    expect(refused({ events: [], length: 0 })).toBe('length: not a whole number of at least 1');
  });
});

describe('decodeFinishOrder', () => {
  const ids = ['a', 'b', 'c'].map(toParticipantId);
  const written = (order: unknown) => JSON.stringify({ order });

  it('reads back the groups placed so far, a partial order included', () => {
    expect(decodeFinishOrder(written([['b'], ['a', 'c']]), ids)).toEqual({ ok: true, value: [['b'], ['a', 'c']] });
    expect(decodeFinishOrder(written([]), ids)).toEqual({ ok: true, value: [] });
  });

  it('refuses damaged text, a foreign seat, a seat placed twice and an empty group, with the reason', () => {
    expect(decodeFinishOrder('{', ids)).toEqual({ ok: false, error: expect.objectContaining({ cause: expect.any(SyntaxError) }) });
    expect(refusal(decodeFinishOrder(written([['a'], ['z']]), ids))).toBe('order[1][0]: not a seat of the game');
    expect(refusal(decodeFinishOrder(written([['a'], ['a', 'b']]), ids))).toBe('places a seat twice');
    expect(refusal(decodeFinishOrder(written([['a'], []]), ids))).toBe('order[1]: not a group of seats');
    expect(refusal(decodeFinishOrder(JSON.stringify({ order: 'a' }), ids))).toBe('order: not a list');
  });
});

describe('decodeTypedRound', () => {
  const ids = [toParticipantId('a'), toParticipantId('b')];
  const typed = { roundNumber: 3, editing: false, values: { a: '12', b: '-' }, entered: ['a'] };

  it('reads back the scores typed for a round', () => {
    expect(decodeTypedRound(JSON.stringify(typed), ids)).toEqual({ ok: true, value: typed });
  });

  it('starts a seat the draft does not hold at zero', () => {
    const written = JSON.stringify({ ...typed, values: { a: '12' } });

    expect(decodeTypedRound(written, ids)).toEqual({ ok: true, value: { ...typed, values: { a: '12', b: '0' } } });
  });

  it('leaves out an entered seat that is no longer at the table', () => {
    const written = JSON.stringify({ ...typed, entered: ['z', 'a'] });

    expect(decodeTypedRound(written, ids)).toEqual({ ok: true, value: typed });
  });

  it('refuses damaged text, a typed score of the wrong type and a text too long to be a score', () => {
    expect(decodeTypedRound('{', ids)).toEqual({ ok: false, error: expect.objectContaining({ cause: expect.any(SyntaxError) }) });
    expect(refusal(decodeTypedRound(JSON.stringify({ ...typed, values: { a: 1, b: '0' } }), ids))).toBe('values.a: not a typed score');
    expect(refusal(decodeTypedRound(JSON.stringify({ ...typed, entered: [1] }), ids))).toBe('entered[0]: not text');
    expect(refusal(decodeTypedRound(JSON.stringify({ ...typed, values: { a: '1'.repeat(40), b: '0' } }), ids))).toBe('values.a: not a typed score');
    expect(refusal(decodeTypedRound(JSON.stringify({ ...typed, roundNumber: 0 }), ids))).toBe('roundNumber: not a whole number of at least 1');
    expect(refusal(decodeTypedRound(JSON.stringify({ ...typed, values: [] }), ids))).toBe('values: not a record');
  });

  it('keeps the seats it is asked for and no other field', () => {
    const written = JSON.stringify({ ...typed, values: { ...typed.values, z: '9' }, extra: true });

    expect(decodeTypedRound(written, ids)).toStrictEqual({ ok: true, value: typed });
  });
});

describe('decodeWaitingPresses', () => {
  const ids = ['a', 'b'].map(toParticipantId);
  const read = (waiting: object) => decodeWaitingPresses(JSON.stringify(waiting), ids);

  it('reads back the presses waiting on a seat, taken off as well as added', () => {
    expect(read({ seat: 'b', presses: -2 })).toEqual({ ok: true, value: { seat: 'b', presses: -2 } });
  });

  it('refuses a seat outside the game, no press at all and half a press, with the reason', () => {
    expect(refusal(read({ seat: 'z', presses: 1 }))).toBe('seat: not a seat of the game');
    expect(refusal(read({ seat: 'a', presses: 0 }))).toBe('presses: not a number of presses');
    expect(refusal(read({ seat: 'a', presses: 1.5 }))).toBe('presses: not a number of presses');
  });
});

describe('decodeTypedSheet', () => {
  const ids = ['a', 'b'].map(toParticipantId);
  const read = (sheet: object) => decodeTypedSheet(JSON.stringify(sheet), ids);

  it('reads back the text of each box, and leaves out a seat that typed nothing or is not in the game', () => {
    expect(read({ editing: true, texts: { a: { wood: '12' }, z: { wood: '3' } } })).toEqual({
      ok: true,
      value: { editing: true, texts: { a: { wood: '12' } } },
    });
  });

  it('refuses a box that holds no typed score, naming it', () => {
    expect(refusal(read({ editing: false, texts: { b: { wood: 12 } } }))).toBe('texts.wood: not a typed score');
  });
});
