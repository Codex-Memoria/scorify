import { describe, expect, it } from '@jest/globals';
import { DomainError } from '@/domain/errors';
import { QUICK_RULES } from '@/domain/game/scoring';
import { finishGame } from '@/domain/game/lifecycle';
import type { RunningGame } from '@/domain/game/types';
import { seatPair, withAddedSeat, withoutSeat } from '@/domain/game/seats';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';

describe('seatPair', () => {
  const seat = (id: string) => ({ id: toParticipantId(id), guestName: id, color: 0 });

  it('gives nothing for fewer or more than two seats', () => {
    expect(seatPair({ participants: [seat('a')] })).toBeUndefined();
    expect(seatPair({ participants: [seat('a'), seat('b'), seat('c')] })).toBeUndefined();
  });
});

describe('an open table', () => {
  const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];
  const running = (over: Partial<RunningGame> = {}, rules: Partial<RunningGame['rulesSnapshot']> = {}): RunningGame => ({
    id: toGameId('g1'),
    templateId: null,
    name: 'Test',
    rulesSnapshot: { ...QUICK_RULES, minPlayers: 2, maxPlayers: 4, ...rules },
    participants: [
      { id: a, guestName: 'Ana', color: 0 },
      { id: b, playerId: toPlayerId('p1'), color: 1 },
    ],
    rounds: [{ index: 1, scores: { [a]: 5, [b]: 8 } }],
    status: 'running',
    startedAt: 0,
    ...over,
  });

  it('seats a registered player, once', () => {
    const next = withAddedSeat(running(), { member: { playerId: toPlayerId('p2') }, id: c, color: 5 });

    expect(next.participants.at(-1)).toEqual({ id: c, playerId: 'p2', color: 5 });
    expect(() => withAddedSeat(running(), { member: { playerId: toPlayerId('p1') }, id: c, color: 5 })).toThrow(new DomainError('nameTaken'));
  });

  it('refuses a blank guest name', () => {
    expect(() => withAddedSeat(running(), { member: { guestName: '  ' }, id: c, color: 0 })).toThrow(new DomainError('nameRequired'));
  });

  it('refuses a guest named like one at the table, ignoring case and spaces', () => {
    expect(() => withAddedSeat(running(), { member: { guestName: ' ana' }, id: c, color: 0 })).toThrow(new DomainError('nameTaken'));
  });

  it.each([
    ['full', running({}, { maxPlayers: 2 })],
    ['finished', finishGame(running(), 'manual', 1)],
  ])('refuses a seat at a %s table', (_case, game) => {
    expect(() => withAddedSeat(game, { member: { guestName: 'Cléo' }, id: c, color: 0 })).toThrow('cannot take another seat');
  });

  it('takes a seat out with its points', () => {
    const next = withoutSeat(running({}, { minPlayers: 1 }), a);

    expect(next.participants.map((p) => p.id)).toEqual([b]);
    expect(next.rounds).toEqual([{ index: 1, scores: { [b]: 8 } }]);
  });

  it('hands the deal back to the first seat when the last seat was the first dealer', () => {
    const game = running({ firstDealerId: b }, { minPlayers: 1 });

    expect(withoutSeat(game, b)).toMatchObject({ firstDealerId: a });
  });

  it('refuses to take out a seat that is not there, or when the table keeps its fewest players', () => {
    expect(() => withoutSeat(running({}, { minPlayers: 1 }), c)).toThrow('Seat c is not in game g1');
    expect(() => withoutSeat(running(), a)).toThrow('cannot lose a seat');
  });
});
