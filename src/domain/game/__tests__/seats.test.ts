import { describe, expect, it } from '@jest/globals';
import { DomainError } from '@/domain/errors';
import { QUICK_RULES } from '@/domain/game/scoring';
import { finishGame } from '@/domain/game/lifecycle';
import { dealerFor } from '@/domain/game/dealer';
import type { Game, RunningGame } from '@/domain/game/types';
import {
  assertNotSeated,
  canAddSeat,
  canRemoveSeat,
  guestSeat,
  isSeated,
  isTableOpen,
  linkGuest,
  seatOf,
  seatPair,
  withAddedSeat,
  withoutSeat,
  withSeatOrder,
} from '@/domain/game/seats';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { aGame } from '@/test/aGame';

const game = { id: toGameId('g1'), participants: [{ id: toParticipantId('s1'), guestName: 'Ana', color: 0 }] };

describe('seatOf', () => {
  it('finds a seat of the game by its id', () => {
    expect(seatOf(game, toParticipantId('s1'))).toBe(game.participants[0]);
  });

  it('throws on an id that is not one of its seats', () => {
    expect(() => seatOf(game, toParticipantId('s9'))).toThrow('Seat s9 is not in game g1');
  });
});

describe('seatPair', () => {
  const seat = (id: string) => ({ id: toParticipantId(id), guestName: id, color: 0 });

  it('gives the two seats of a two-sided game in seat order', () => {
    const [a, b] = [seat('a'), seat('b')];
    expect(seatPair({ participants: [a, b] })).toEqual([a, b]);
  });

  it('gives nothing for fewer or more than two seats', () => {
    expect(seatPair({ participants: [seat('a')] })).toBeUndefined();
    expect(seatPair({ participants: [seat('a'), seat('b'), seat('c')] })).toBeUndefined();
  });
});

describe('withSeatOrder', () => {
  const [a, b] = [toParticipantId('a'), toParticipantId('b')];
  const table = aGame({ guests: ['a', 'b'] });

  it('gives the seats in the order asked', () => {
    expect(withSeatOrder(table, [b, a]).participants.map((p) => p.id)).toEqual([b, a]);
  });

  it('throws on an order that drops or repeats a seat', () => {
    expect(() => withSeatOrder(table, [b])).toThrow('Seat order b does not match game');
    expect(() => withSeatOrder(table, [a, a])).toThrow('Seat order a, a does not match game');
  });
});

describe('guest seats', () => {
  const ben = toPlayerId('ben');
  const table = {
    id: toGameId('g1'),
    participants: [
      { id: toParticipantId('s1'), guestName: 'Ana', color: 3 },
      { id: toParticipantId('s2'), playerId: ben, color: 1 },
      { id: toParticipantId('s3'), members: [{ playerId: toPlayerId('cy') }], color: 2 },
    ],
  };

  it('finds the guest at a seat, with their name', () => {
    expect(guestSeat(table, toParticipantId('s1'))).toEqual({ seat: table.participants[0], guestName: 'Ana' });
  });

  it('throws on a seat that holds no guest', () => {
    expect(() => guestSeat(table, toParticipantId('s2'))).toThrow('Seat s2 of game g1 is not a guest');
    expect(() => guestSeat(table, toParticipantId('s9'))).toThrow('Seat s9 of game g1 is not a guest');
  });

  it.each([
    ['seated alone', 'ben', true],
    ['seated in a team', 'cy', true],
    ['not at the table', 'dee', false],
  ])('says whether a player is seated: %s', (_place, playerId, seated) => {
    expect(isSeated(table, toPlayerId(playerId))).toBe(seated);
  });

  it('refuses a player already at the table, alone or in a team', () => {
    expect(() => assertNotSeated(table, ben)).toThrow(new DomainError('nameTaken'));
    expect(() => assertNotSeated(table, toPlayerId('cy'))).toThrow(new DomainError('nameTaken'));
    expect(() => assertNotSeated(table, toPlayerId('dee'))).not.toThrow();
  });

  it('links the guest to the player, keeping the seat and its colour', () => {
    const dee = toPlayerId('dee');

    expect(linkGuest(table.participants, toParticipantId('s1'), dee)).toEqual([
      { id: toParticipantId('s1'), playerId: dee, color: 3 },
      table.participants[1],
      table.participants[2],
    ]);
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

  it('is a running game of single players on a free sheet or one that takes any number of seats', () => {
    expect(isTableOpen(running())).toBe(true);
    expect(isTableOpen(running({}, { calculator: 'skyjo' }))).toBe(true);
    expect(isTableOpen(running({}, { calculator: 'wins' }))).toBe(true);
  });

  it('is closed once finished, for teams, and for a sheet that fixes who plays, the order being placed included', () => {
    expect(isTableOpen(finishGame(running(), 'manual', 1))).toBe(false);
    expect(isTableOpen(running({ participants: [{ id: a, members: [{ guestName: 'Ana' }, { guestName: 'Bo' }], color: 0 }] }))).toBe(false);
    for (const calculator of ['tarot', 'belote', 'yams', 'molkky', 'pingPong', 'finishOrder'] as const) {
      expect(isTableOpen(running({}, { calculator }))).toBe(false);
    }
  });

  it.each([
    ['below the most players', running(), true],
    ['at the most players', running({}, { maxPlayers: 2 }), false],
  ])('tells whether a seat can be added %s', (_case, game, expected) => {
    expect(canAddSeat(game)).toBe(expected);
  });

  it.each([
    ['above the fewest players', running({}, { minPlayers: 1 }), true],
    ['at the fewest players', running(), false],
    ['with one seat left, whatever the fewest players', running({ participants: [{ id: a, guestName: 'Ana', color: 0 }] }, { minPlayers: 0 }), false],
  ])('tells whether a seat can be removed %s', (_case, game, expected) => {
    expect(canRemoveSeat(game)).toBe(expected);
  });

  it('seats a guest last, on the first colour nobody wears, and leaves the rounds as they were', () => {
    const next = withAddedSeat(running(), { member: { guestName: 'Cléo' }, id: c, color: 0 });

    expect(next.participants.map((p) => [p.id, p.color])).toEqual([
      [a, 0],
      [b, 1],
      [c, 2],
    ]);
    expect(next.rounds).toEqual(running().rounds);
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

  it('hands the deal to the seat after when the first dealer leaves', () => {
    const game = running({ firstDealerId: a }, { minPlayers: 1 });

    expect(withoutSeat(game, a)).toMatchObject({ firstDealerId: b });
  });

  it('keeps the first dealer when another seat leaves', () => {
    const game = running({ firstDealerId: b }, { minPlayers: 1 });

    expect(withoutSeat(game, a)).toMatchObject({ firstDealerId: b });
  });

  it('hands the deal back to the first seat when the last seat was the first dealer', () => {
    const game = running({ firstDealerId: b }, { minPlayers: 1 });

    expect(withoutSeat(game, b)).toMatchObject({ firstDealerId: a });
  });

  it('keeps the dealer of the next round when a seat joins, leaves or moves', () => {
    const rounds = [1, 2, 3].map((index) => ({ index, scores: { [a]: 5, [b]: 8 } }));
    const game = running({ firstDealerId: a, rounds }, { minPlayers: 1, rotatingDealer: true });
    const joined = withAddedSeat(game, { member: { guestName: 'Cléo' }, id: c, color: 0 });
    const dealer = (g: Game) => dealerFor(g, 4)?.id;

    expect([dealer(game), dealer(joined), dealer(withSeatOrder(joined, [c, b, a])), dealer(withoutSeat(joined, a))]).toEqual([b, b, b, b]);
  });

  it('refuses to take out a seat that is not there, or when the table keeps its fewest players', () => {
    expect(() => withoutSeat(running({}, { minPlayers: 1 }), c)).toThrow('Seat c is not in game g1');
    expect(() => withoutSeat(running(), a)).toThrow('cannot lose a seat');
  });
});
