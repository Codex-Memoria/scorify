import { describe, expect, it } from '@jest/globals';
import { cutterFor, dealerFor, dealerSeatFor, passDeal, withTable } from '@/domain/game/dealer';
import type { RunningGame } from '@/domain/game/types';
import { toParticipantId } from '@/domain/game/ids';
import { aGame } from '@/test/aGame';
import { firstOf, required } from '@/test/required';

describe('dealer', () => {
  type Setup = Partial<Pick<RunningGame, 'participants' | 'firstDealerId' | 'firstDealerSeat'>>;
  const dealing = (extra: Setup = {}) => aGame({ rules: { rotatingDealer: true }, ...extra });

  const dealingRounds = (count: number) => Array.from({ length: count }, (_, i) => ({ index: i + 1, scores: {} }));

  it('has no dealer unless the game rotates it', () => {
    expect(dealerFor(aGame(), 1)).toBeUndefined();
  });

  it('starts with the first dealer and follows the playing order', () => {
    const g = dealing({ firstDealerId: toParticipantId('b') });
    expect([1, 2, 3, 4].map((r) => dealerFor(g, r)?.id)).toEqual(['b', 'c', 'a', 'b']);
  });

  it('defaults to the first seat', () => {
    expect(dealerFor(dealing(), 1)?.id).toBe('a');
  });

  describe('once the table changes', () => {
    const [a, b, c] = firstOf(dealing().participants, 3, 'seats');
    const played = (rounds: number, extra: Setup = {}) => ({ ...dealing(extra), rounds: dealingRounds(rounds) });
    const next = (g: RunningGame) => dealerFor(g, g.rounds.length + 1)?.id;

    it.each([0, 1, 2, 3, 4])('stays the same for the next round after %i rounds, in a new order', (rounds) => {
      const g = played(rounds, { firstDealerId: toParticipantId('b') });

      expect(next(withTable(g, [b, a, c]))).toBe(next(g));
    });

    it('goes to the seat after when the dealer leaves', () => {
      const g = played(1);

      expect(next(g)).toBe('b');
      expect(next(withTable(g, [a, c]))).toBe('c');
    });

    it('goes back to the first seat when the dealer who leaves sat last', () => {
      expect(next(withTable(played(2), [a, b]))).toBe('a');
    });

    it('names no first dealer in a game that has none', () => {
      expect(withTable(aGame(), [b, a, c])).not.toHaveProperty('firstDealerId');
    });

    it('refuses a table without anyone of the one before', () => {
      expect(() => withTable(played(1), [])).toThrow('keeps no seat');
    });
  });

  it('has the seat before the dealer cut', () => {
    const g = dealing({ firstDealerId: toParticipantId('b') });
    expect([1, 2].map((r) => cutterFor(g, r)?.id)).toEqual(['a', 'b']);
  });

  it('has the last seat cut the first round when the first seat deals', () => {
    const g = dealing({ firstDealerId: toParticipantId('a') });

    expect(cutterFor(g, 1)?.id).toBe('c');
  });

  it('hands the deal on to the next seat', () => {
    const g = dealing({ firstDealerId: toParticipantId('a') });
    expect(dealerFor({ ...g, ...passDeal(g) }, 1)?.id).toBe('b');
  });

  it('comes back to the first seat after the last one deals', () => {
    const g = dealing({ firstDealerId: toParticipantId('c') });

    expect(dealerFor({ ...g, ...passDeal(g) }, 1)?.id).toBe('a');
  });

  describe('in a team game', () => {
    const teamsOf = (ana: string[], ben: string[], extra: Setup = {}) =>
      dealing({
        participants: [
          { id: toParticipantId('t1'), color: 0, members: ana.map((guestName) => ({ guestName })) },
          { id: toParticipantId('t2'), color: 1, members: ben.map((guestName) => ({ guestName })) },
        ],
        ...extra,
      });
    const who = (g: RunningGame, r: number) => required(dealerSeatFor(g, r)?.member, `dealer of round ${r}`).guestName;

    it('alternates players between teams when dealing', () => {
      const teams = teamsOf(['Ana', 'Cléo'], ['Ben', 'Dan']);
      expect([1, 2, 3, 4, 5].map((r) => who(teams, r))).toEqual(['Ana', 'Ben', 'Cléo', 'Dan', 'Ana']);
      expect(dealerFor(teams, 2)?.id).toBe('t2');
      expect(who({ ...teams, ...passDeal(teams) }, 1)).toBe('Ben');
    });

    it('deals in turn when the teams are not the same size', () => {
      const teams = teamsOf(['Ana', 'Cléo'], ['Ben']);

      expect([1, 2, 3, 4].map((r) => who(teams, r))).toEqual(['Ana', 'Ben', 'Cléo', 'Ana']);
    });

    it('keeps the player who deals next when the teams change places', () => {
      const teams = { ...teamsOf(['Ana', 'Cléo'], ['Ben', 'Dan']), rounds: dealingRounds(2) };
      const [first, second] = firstOf(teams.participants, 2, 'teams');

      expect(who(teams, 3)).toBe('Cléo');
      expect(who(withTable(teams, [second, first]), 3)).toBe('Cléo');
    });

    it('comes back to the first player after the last one deals', () => {
      const teams = teamsOf(['Ana', 'Cléo'], ['Ben'], { firstDealerSeat: 2 });

      expect(who({ ...teams, ...passDeal(teams) }, 1)).toBe('Ana');
    });
  });
});
