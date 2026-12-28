import { describe, expect, it } from '@jest/globals';
import { roundDraft, roundSetup, winnerOf } from '@/domain/game/roundDraft';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import type { Game, Rules } from '@/domain/game/types';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { aMolkkyGame, aSavedMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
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
  it('describes a new round: number and totals so far', () => {
    const g = game({}, [{ a: 10, b: 30, c: 30 }]);
    expect(roundSetup(g)).toMatchObject({ roundNumber: 2, isEditing: false, before: { a: 10, b: 30, c: 30 } });
  });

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

  it('says when validating ends the game', () => {
    const g = game({ targetScore: 100 }, [{ a: 90, b: 0, c: 0 }]);

    expect(roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '20', b: '0', c: '0' }), entered: new Set() }).end).toMatchObject({
      ended: true,
      reason: 'target',
      reachedBy: ['a'],
    });
  });

  describe('correcting an earlier round', () => {
    const two = game({ targetScore: 100 }, [
      { a: 10, b: 0, c: 0 },
      { a: 10, b: 0, c: 0 },
    ]);
    const correct = (a: string) =>
      roundDraft(two, { setup: roundSetup(two, 1), text: bySeat({ a, b: '0', c: '0' }), entered: new Set(seatIds('a', 'b', 'c')) });

    it('ends the game when the corrected round brings a total to the target, the later rounds being kept', () => {
      expect(correct('500').end).toMatchObject({ ended: true, reason: 'target', reachedBy: ['a'] });
    });

    it('counts the later rounds: the corrected round and they together can reach the target', () => {
      expect(correct('90').end).toMatchObject({ ended: true, reason: 'target', reachedBy: ['a'] });
    });

    it('keeps the game open while the corrected totals stay under the target', () => {
      expect(correct('50').end).toMatchObject({ ended: false, reachedBy: [] });
    });

    it('names the winner on the totals of every round, the lead stopping at the corrected one', () => {
      const draft = correct('500');

      expect(draft.lead).toEqual({ ids: ['a'], total: 500 });
      expect(draft.winner).toEqual({ ids: ['a'], total: 510 });
    });

    it('names no winner while the game goes on', () => {
      expect(correct('50').winner).toBeUndefined();
    });
  });

  it('names no winner of the ending round while a seat has no score where the lowest wins', () => {
    const g = game({ targetScore: 100, winCondition: 'lowest' });
    const d = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '120', b: '0', c: '0' }), entered: new Set(seatIds('a')) });

    expect(d.end.ended).toBe(true);
    expect(d.winner).toBeUndefined();
  });

  it('names the last Mölkky player in as the winner although every total is 0', () => {
    const miss = molkkyThrow;
    const g = aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], ['a', 'b']);
    const d = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '0', b: '0' }), entered: new Set(seatIds('a', 'b')) });

    expect(d.end).toMatchObject({ ended: true, reason: 'lastStanding', reachedBy: ['b'] });
    expect(d.winner).toEqual({ ids: ['b'], total: 0 });
  });

  it('names the seat first on the totals when the round limit ends a Mölkky game, as the ranking does', () => {
    const hit = molkkyThrow;
    const played = aMolkkyGame([hit('a', 12), hit('b', 11), hit('a', 12), hit('b', 9), hit('a', 6)], ['a', 'b']);
    const g = { ...played, rulesSnapshot: { ...played.rulesSnapshot, maxRounds: 3 } };
    const d = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '0', b: '0' }), entered: new Set(seatIds('a', 'b')) });

    expect(d.end).toMatchObject({ ended: true, reason: 'maxRounds' });
    expect(d.winner).toEqual({ ids: ['a'], total: 30 });
    expect(ranking(g).map((row) => [row.participant.id, row.rank])).toEqual([
      ['a', 1],
      ['b', 2],
    ]);
  });

  it('keeps the lead on the totals where the winner the rules decided holds fewer points', () => {
    const miss = molkkyThrow;
    const g = aSavedMolkkyGame([miss('a'), miss('a'), miss('a'), molkkyThrow('a', 7)], [{}, {}, {}, { a: 7 }], ['a', 'b']);
    const d = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '0', b: '0' }), entered: new Set(seatIds('a', 'b')) });

    expect(d.winner).toEqual({ ids: ['b'], total: 0 });
    expect(d.lead).toEqual({ ids: ['a'], total: 7 });
  });

  describe('correcting the last round', () => {
    const last = game({ targetScore: 100 }, [
      { a: 10, b: 0, c: 0 },
      { a: 95, b: 0, c: 0 },
    ]);

    it('previews the end without the round being corrected', () => {
      const d = roundDraft(last, { setup: roundSetup(last, 2), text: bySeat({ a: '20', b: '0', c: '0' }), entered: new Set() });

      expect(d.end.ended).toBe(false);
    });

    it('ends the game when the corrected round reaches the target with the rounds before it', () => {
      const d = roundDraft(last, { setup: roundSetup(last, 2), text: bySeat({ a: '95', b: '0', c: '0' }), entered: new Set() });

      expect(d.end).toMatchObject({ ended: true, reason: 'target' });
    });
  });
});

describe('roundDraft lead', () => {
  const leadOf = (g: Game, typed: Record<string, string>, editIndex?: number) =>
    roundDraft(g, { setup: roundSetup(g, editIndex), text: bySeat(typed), entered: new Set(seatIds('a', 'b', 'c')) }).lead;

  it('names who ranks first after the round, not before it', () => {
    const g = game({}, [{ a: 30, b: 10, c: 0 }]);
    expect(leadOf(g, { a: '0', b: '40', c: '0' })).toEqual({ ids: ['b'], total: 50 });
  });

  it('keeps the seats tied at the top', () => {
    const g = game({}, [{ a: 30, b: 10, c: 0 }]);
    expect(leadOf(g, { a: '0', b: '20', c: '10' })).toEqual({ ids: ['a', 'b'], total: 30 });
  });

  it('ranks the lowest total first when the lowest wins', () => {
    const g = game({ winCondition: 'lowest' }, [{ a: 30, b: 10, c: 20 }]);
    expect(leadOf(g, { a: '0', b: '25', c: '0' })).toEqual({ ids: ['c'], total: 20 });
  });

  it('names nobody while no one has scored', () => {
    expect(leadOf(game({}), { a: '0', b: '0', c: '0' })).toBeUndefined();
  });

  it('counts a corrected round from the rounds before it only', () => {
    const g = game({}, [
      { a: 10, b: 0, c: 0 },
      { a: 0, b: 50, c: 0 },
    ]);
    expect(leadOf(g, { a: '5', b: '0', c: '0' }, 1)).toEqual({ ids: ['a'], total: 5 });
  });

  it('crowns nobody on a partial entry where the lowest wins, an untyped 0 being the best score', () => {
    const g = game({ winCondition: 'lowest' });
    const partial = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '12', b: '0', c: '0' }), entered: new Set(seatIds('a')) });
    expect(partial.lead).toBeUndefined();
    expect(partial.isSettled).toBe(false);
  });

  it('previews the totals after the round, brought back to zero under the floor and left negative without it', () => {
    const rounds = [{ a: 300, b: 100, c: 0 }];
    const typed = bySeat({ a: '-500', b: '50', c: '0' });
    const entered = new Set(seatIds('a', 'b', 'c'));
    const floored = game({ floorAtZero: true }, rounds);

    expect(roundDraft(floored, { setup: roundSetup(floored), text: typed, entered }).after).toEqual({ a: 0, b: 150, c: 0 });
    expect(roundDraft(game({}, rounds), { setup: roundSetup(game({}, rounds)), text: typed, entered }).after).toEqual({ a: -200, b: 150, c: 0 });
  });

  it('leads on the floored total: a seat that fell below zero does not trail one at zero', () => {
    const g = game({ floorAtZero: true, winCondition: 'lowest' }, [{ a: 300, b: 0, c: 0 }]);
    const d = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '-500', b: '10', c: '0' }), entered: new Set(seatIds('a', 'b', 'c')) });

    expect(d.lead).toEqual({ ids: ['a', 'c'], total: 0 });
  });

  it('is not settled while a typed field was emptied, which would otherwise count 0', () => {
    const g = game({ winCondition: 'lowest' });
    const emptied = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '50', b: '', c: '10' }), entered: new Set(seatIds('a', 'b', 'c')) });
    expect(emptied.isSettled).toBe(false);
    expect(emptied.lead).toBeUndefined();
  });

  it('keeps the provisional leader on a partial entry where the highest wins', () => {
    const g = game({}, [{ a: 30, b: 10, c: 0 }]);
    const partial = roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '0', b: '40', c: '0' }), entered: new Set(seatIds('b')) });
    expect(partial.lead).toEqual({ ids: ['b'], total: 50 });
    expect(partial.isSettled).toBe(false);
  });

  it('settles once every seat is typed or its score deduced from the round total', () => {
    const g = game({ roundTotal: 250 });
    expect(roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '100', b: '50', c: '0' }), entered: new Set(seatIds('a', 'b')) }).isSettled).toBe(
      true
    );
    expect(roundDraft(g, { setup: roundSetup(g), text: bySeat({ a: '100', b: '0', c: '0' }), entered: new Set(seatIds('a')) }).isSettled).toBe(false);
  });
});

describe('winnerOf', () => {
  it('is every seat tied on the best total', () => {
    expect(winnerOf(game({}, [{ a: 10, b: 30, c: 30 }]))).toEqual({ ids: ['b', 'c'], total: 30 });
  });

  it('is the lowest total where the lowest wins', () => {
    expect(winnerOf(game({ winCondition: 'lowest' }, [{ a: 10, b: 30, c: 20 }]))).toEqual({ ids: ['a'], total: 10 });
  });

  it('is nobody before a point is scored', () => {
    expect(winnerOf(game({}))).toBeUndefined();
  });

  it('is the winner the throws decided, at exactly the target', () => {
    const throws = [12, 12, 12, 12, 2].flatMap((pin) => [molkkyThrow('a', pin), molkkyThrow('b', 3)]);

    expect(winnerOf(aMolkkyGame(throws, ['a', 'b']))).toEqual({ ids: ['a'], total: 50 });
  });

  it('is nobody at darts while no player has checked out, whatever the scores', () => {
    expect(winnerOf(game({ calculator: 'darts', targetScore: 301 }, [{ a: 60, b: 0, c: 0 }]))).toBeUndefined();
  });
});
