import { describe, expect, it } from '@jest/globals';
import { roundDraft, roundSetup, winnerOf } from '@/domain/game/roundDraft';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Rules } from '@/domain/game/types';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { bySeat, seatIds } from '@/test/seats';

function game(rules: Partial<Rules>, rounds: Record<string, number>[] = []): Game {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Test',
    rulesSnapshot: { ...QUICK_RULES, ...rules },
    participants: ['a', 'b', 'c'].map((id, color) => ({ id: toParticipantId(id), guestName: id, color })),
    rounds: rounds.map((scores, i) => ({ index: i + 1, scores })),
    status: 'running',
    startedAt: 0,
  };
}

describe('roundSetup', () => {
  it('describes a correction from the rounds before it; an unknown round means a new one', () => {
    const g = game({}, [
      { a: 10, b: 0, c: 0 },
      { a: 0, b: 50, c: 0 },
    ]);
    expect(roundSetup(g, 1)).toMatchObject({ roundNumber: 1, isEditing: true, before: { a: 0, b: 0, c: 0 } });
    expect(roundSetup(g, 2)).toMatchObject({ roundNumber: 2, isEditing: true, before: { a: 10, b: 0, c: 0 } });
    expect(roundSetup(g, 9)).toMatchObject({ roundNumber: 3, isEditing: false });
  });
});

describe('roundDraft', () => {
  it('reads typed text, and lists what is not a whole number or not allowed', () => {
    const g = game({ allowNegative: false });
    const d = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '1 200', b: 'x', c: '-5' }), entered: new Set(seatIds('a', 'b', 'c')) });
    expect(d.parsed).toEqual({ a: 1200, b: null, c: -5 });
    expect(d.scores).toEqual({ a: 1200, b: 0, c: -5 });
    expect(d.problems).toEqual([
      { participantId: 'b', error: 'notInteger' },
      { participantId: 'c', error: 'negative' },
    ]);
  });

  it('deduces the last score from the round total, then reports a gap once all are typed', () => {
    const g = game({ roundTotal: 250, allowNegative: true });
    const d = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '100', b: '50', c: '0' }), entered: new Set(seatIds('a', 'b')) });
    expect(d.auto).toEqual({ participantId: 'c', value: 100 });
    expect(d.scores).toMatchObject({ c: 100 });
    expect(roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '100', b: '50', c: '0' }), entered: new Set(seatIds('a', 'b', 'c')) }).gap).toBe(
      -100
    );
  });

  it('names no winner of the ending round while a seat has no score where the lowest wins', () => {
    const g = game({ targetScore: 100, winCondition: 'lowest' });
    const d = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '120', b: '0', c: '0' }), entered: new Set(seatIds('a')) });

    expect(d.end.ended).toBe(true);
    expect(d.winner).toBeUndefined();
  });
});

describe('roundDraft lead', () => {
  const leadOf = (g: Game, typed: Record<string, string>, editIndex?: number) =>
    roundDraft(g, { setup: roundSetup(g, editIndex), text: bySeat(typed), entered: new Set(seatIds('a', 'b', 'c')) }).lead;

  it('ranks the lowest total first when the lowest wins', () => {
    const g = game({ winCondition: 'lowest' }, [{ a: 30, b: 10, c: 20 }]);
    expect(leadOf(g, { a: '0', b: '25', c: '0' })).toEqual({ ids: ['c'], total: 20 });
  });
});

describe('winnerOf', () => {
  it('is nobody before a point is scored', () => {
    expect(winnerOf(game({}))).toBeUndefined();
  });

  it('is nobody at darts while no player has checked out, whatever the scores', () => {
    expect(winnerOf(game({ calculator: 'darts', targetScore: 301 }, [{ a: 60, b: 0, c: 0 }]))).toBeUndefined();
  });
});
