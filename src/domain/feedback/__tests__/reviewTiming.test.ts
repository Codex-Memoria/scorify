import { describe, expect, it } from '@jest/globals';
import { hasPlayedEnoughToReview } from '@/domain/feedback/reviewTiming';
import { finishGame } from '@/domain/game/lifecycle';
import type { FinishedGame } from '@/domain/game/types';
import { aGame } from '@/test/aGame';

const FRIDAY_LATE_MS = new Date(2026, 8, 18, 23, 50).getTime();
const SATURDAY_EARLY_MS = new Date(2026, 8, 19, 0, 10).getTime();

const playedAt = (endedAtMs: number): FinishedGame => finishGame(aGame({ rounds: [{ a: 1, b: 2, c: 3 }] }), 'manual', endedAtMs);
const times = <T>(count: number, item: T): T[] => Array.from({ length: count }, () => item);

describe('hasPlayedEnoughToReview', () => {
  it('refuses four games', () => {
    expect(hasPlayedEnoughToReview([...times(3, playedAt(FRIDAY_LATE_MS)), playedAt(SATURDAY_EARLY_MS)])).toBe(false);
  });
});
