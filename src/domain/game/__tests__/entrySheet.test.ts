import { describe, expect, it } from '@jest/globals';
import { appendDeal } from '@/domain/game/dealRounds';
import { correctionSheet, entrySheet } from '@/domain/game/entrySheet';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toParticipantId } from '@/domain/game/ids';
import type { Game, Rules } from '@/domain/game/types';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';

const game = (rules: Partial<Rules>, seats = 2, rounds = 0) => ({
  rulesSnapshot: { ...QUICK_RULES, ...rules },
  participants: Array.from({ length: seats }, (_, i) => ({ id: toParticipantId(`s${i}`), guestName: `J${i}`, color: i })),
  rounds: Array.from({ length: rounds }, (_, i) => ({ index: i + 1, scores: {} })),
});

describe('entrySheet', () => {
  it('enters a final-scoring game once on its final sheet, then freely', () => {
    expect(entrySheet(game({ finalScoring: true }, 3))).toBe('final');
    expect(entrySheet(game({ finalScoring: true }, 3, 1))).toBe('round');
    expect(entrySheet(game({}, 3))).toBe('round');
  });
});

describe('correctionSheet', () => {
  describe('of a Belote or Coinche round', () => {
    const played = (calculator: 'belote' | 'coinche', ...points: readonly number[]) => {
      const bid = calculator === 'coinche' ? { bid: { contract: 100, coinche: 'none' as const } } : {};

      return points.reduce<Game>(
        (game, takerPoints) => ({ ...game, rounds: appendDeal(game, aDeal({ takerPoints, ...bid })) }),
        aBeloteGame({ calculator })
      );
    };

    it('is free entry for a litige a later round took, which the deal sheet would lose or count twice', () => {
      const game = played('belote', 81, 100);

      expect([1, 2].map((index) => correctionSheet(game, index))).toEqual(['round', 'belote']);
    });
  });
});
