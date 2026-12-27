import { describe, expect, it } from '@jest/globals';
import { appendDeal } from '@/domain/game/dealRounds';
import { canEnterOnSheet, correctionSheet, entrySheet } from '@/domain/game/entrySheet';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toParticipantId } from '@/domain/game/ids';
import type { Calculator, Game, Rules } from '@/domain/game/types';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { bySeat } from '@/test/seats';

const game = (rules: Partial<Rules>, seats = 2, rounds = 0) => ({
  rulesSnapshot: { ...QUICK_RULES, ...rules },
  participants: Array.from({ length: seats }, (_, i) => ({ id: toParticipantId(`s${i}`), guestName: `J${i}`, color: i })),
  rounds: Array.from({ length: rounds }, (_, i) => ({ index: i + 1, scores: {} })),
});

describe('entrySheet', () => {
  it('opens the calculator of the game, shared by its variants', () => {
    expect(entrySheet(game({ calculator: 'tarot' }, 4))).toBe('tarot');
    expect(entrySheet(game({ calculator: 'unoFlip' }, 3))).toBe('uno');
    expect(entrySheet(game({ calculator: 'coinche' }))).toBe('belote');
    expect(entrySheet(game({ calculator: 'palet' }))).toBe('mene');
  });

  it('opens the order sheet for a finish order, whatever the number of seats', () => {
    expect(entrySheet(game({ calculator: 'finishOrder' }, 5))).toBe('finishOrder');
    expect(entrySheet(game({ calculator: 'finishOrder' }, 2))).toBe('finishOrder');
  });

  it('falls back to free entry when a two-sided calculator has another number of seats', () => {
    expect(entrySheet(game({ calculator: 'belote' }, 4))).toBe('round');
    expect(entrySheet(game({ calculator: 'pingPong' }, 3))).toBe('round');
  });

  it('enters a final-scoring game once on its final sheet, then freely', () => {
    expect(entrySheet(game({ finalScoring: true }, 3))).toBe('final');
    expect(entrySheet(game({ finalScoring: true }, 3, 1))).toBe('round');
    expect(entrySheet(game({}, 3))).toBe('round');
  });
});

describe('correctionSheet', () => {
  it('corrects a finish order on the order sheet and any other game in free entry', () => {
    const rulesOf = (calculator: Calculator) => ({ ...aBeloteGame(), rulesSnapshot: { ...QUICK_RULES, calculator } });

    expect(correctionSheet(rulesOf('finishOrder'), 1)).toBe('finishOrder');
    expect(correctionSheet(rulesOf('wins'), 1)).toBe('round');
    expect(correctionSheet({ ...aBeloteGame(), rulesSnapshot: QUICK_RULES }, 1)).toBe('round');
  });

  describe('of a Belote or Coinche round', () => {
    const played = (calculator: 'belote' | 'coinche', ...points: readonly number[]) => {
      const bid = calculator === 'coinche' ? { bid: { contract: 100, coinche: 'none' as const } } : {};

      return points.reduce<Game>(
        (game, takerPoints) => ({ ...game, rounds: appendDeal(game, aDeal({ takerPoints, ...bid })) }),
        aBeloteGame({ calculator })
      );
    };

    it.each(['belote', 'coinche'] as const)('is the deal sheet at %s when the round keeps a deal nothing locks', (calculator) => {
      const game = played(calculator, 100, 100);

      expect([1, 2].map((index) => correctionSheet(game, index))).toEqual(['belote', 'belote']);
    });

    it('is free entry for a round that keeps no deal, or that does not exist', () => {
      const typed = aBeloteGame({ rounds: [{ index: 1, scores: bySeat({ a: 100, b: 62 }) }] });

      expect([1, 2].map((index) => correctionSheet(typed, index))).toEqual(['round', 'round']);
    });

    it('is free entry for a litige a later round took, which the deal sheet would lose or count twice', () => {
      const game = played('belote', 81, 100);

      expect([1, 2].map((index) => correctionSheet(game, index))).toEqual(['round', 'belote']);
    });

    it('is free entry for a round whose deal the scoring no longer gives', () => {
      const game = played('belote', 100);

      expect(correctionSheet({ ...game, rulesSnapshot: { ...game.rulesSnapshot, belote: { roundToTen: true } } }, 1)).toBe('round');
    });
  });
});

describe('canEnterOnSheet', () => {
  it('needs two seats on two-sided sheets only', () => {
    expect(canEnterOnSheet('manille', 2)).toBe(true);
    expect(canEnterOnSheet('manille', 3)).toBe(false);
    expect(canEnterOnSheet('tarot', 5)).toBe(true);
  });
});
