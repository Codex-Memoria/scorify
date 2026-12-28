import { describe, expect, it } from '@jest/globals';
import { decidedEndOf, decidedWinnerOf, isWonByLastStanding } from '@/domain/game/decidedWinner';
import { aGame } from '@/test/aGame';
import { aMolkkyGame, molkkyThrow as hit } from '@/test/molkkyGame';

const miss = hit;
const seats = ['a', 'b'];

describe('decidedWinnerOf', () => {
  it('names the Mölkky player who reaches the target', () => {
    const toFifty = [hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 2)];

    expect(decidedWinnerOf(aMolkkyGame(toFifty, seats))).toBe('a');
  });

  it('names the last Mölkky player in', () => {
    expect(decidedWinnerOf(aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], seats))).toBe('b');
  });

  it('names nobody while a Mölkky game goes on', () => {
    expect(decidedWinnerOf(aMolkkyGame([hit('a', 5), miss('b')], seats))).toBeUndefined();
  });

  it('names nobody where the totals rank the seats', () => {
    expect(decidedWinnerOf(aGame({ rounds: [{ a: 10, b: 30 }] }))).toBeUndefined();
    expect(decidedWinnerOf(aGame({ rounds: [{ a: 10, b: 30 }], rules: { calculator: 'tarot' } }))).toBeUndefined();
  });
});

describe('decidedEndOf', () => {
  it('says how the Mölkky end named its winner', () => {
    const toFifty = [hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 2)];

    expect(decidedEndOf(aMolkkyGame(toFifty, seats))).toEqual({ winnerId: 'a', wonBy: 'target' });
    expect(decidedEndOf(aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], seats))).toEqual({
      winnerId: 'b',
      wonBy: 'lastStanding',
    });
  });

  it('names no end while the game goes on, or for a ranking by totals', () => {
    expect(decidedEndOf(aMolkkyGame([hit('a', 5), miss('b')], seats))).toBeUndefined();
    expect(decidedEndOf(aGame({ rounds: [{ a: 10, b: 30 }] }))).toBeUndefined();
  });
});

describe('isWonByLastStanding', () => {
  it('holds for the last player in, whatever its total', () => {
    expect(isWonByLastStanding(aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], seats))).toBe(true);
    expect(isWonByLastStanding(aMolkkyGame([hit('a', 8), hit('b', 5), miss('a'), miss('a'), miss('a')], seats))).toBe(true);
  });

  it('does not hold at the target, while the game goes on, nor for a ranking by totals', () => {
    const toFifty = [hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 12), hit('b', 1), hit('a', 2)];

    expect(isWonByLastStanding(aMolkkyGame(toFifty, seats))).toBe(false);
    expect(isWonByLastStanding(aMolkkyGame([hit('a', 5), miss('b')], seats))).toBe(false);
    expect(isWonByLastStanding(aGame({ rounds: [{ a: 3, b: 3 }] }))).toBe(false);
  });
});
