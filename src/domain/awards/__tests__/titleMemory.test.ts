import { describe, expect, it } from '@jest/globals';
import type { PastResult, TitleId } from '@/domain/awards/titleCatalog';
import { playedGameKey } from '@/domain/game/playedGameKey';
import { isFirstTimeTitle, memoryFactor, NEVER_FACTOR, RECENT_FACTOR, RECENT_GAMES, repeatsLastTitle } from '@/domain/awards/titleMemory';

/** Earlier games, newest first, each giving the title at the same place of `titles` (undefined for none). */
const past = (...titles: (TitleId | undefined)[]): PastResult[] =>
  titles.map((title) => ({
    gameKey: playedGameKey({ templateId: null, name: 'Test' }),
    rank: 2,
    ranks: new Map(),
    seats: 3,
    hasWon: false,
    hasFinishedLast: false,
    total: 10,
    winCondition: 'highest',
    endedAt: 0,
    ...(title === undefined ? {} : { title }),
  }));

describe('repeatsLastTitle', () => {
  it('reads the title of the newest game only', () => {
    expect(repeatsLastTitle(past('closer', 'silver'), 'closer')).toBe(true);
    expect(repeatsLastTitle(past('silver', 'closer'), 'closer')).toBe(false);
  });

  it('has nothing to repeat for a first game, a game without a title, a guest or a team', () => {
    expect(repeatsLastTitle([], 'closer')).toBe(false);
    expect(repeatsLastTitle(past(undefined, 'closer'), 'closer')).toBe(false);
    expect(repeatsLastTitle(undefined, 'closer')).toBe(false);
  });
});

describe('memoryFactor', () => {
  it('has no memory for a guest or a team', () => {
    expect(memoryFactor(undefined, 'closer')).toBe(1);
  });

  it('boosts a title the player never received', () => {
    expect(memoryFactor(past('silver', 'bronze', undefined), 'closer')).toBe(NEVER_FACTOR);
    expect(memoryFactor([], 'closer')).toBe(NEVER_FACTOR);
  });

  it('weighs a title received in the recent games less', () => {
    expect(memoryFactor(past('silver', 'closer'), 'closer')).toBe(RECENT_FACTOR);
  });

  it('weighs a title received several times lately less each time', () => {
    expect(memoryFactor(past('closer', 'silver', 'closer'), 'closer')).toBe(RECENT_FACTOR ** 2);
  });

  it('leaves a title received long ago at its plain weight', () => {
    const old = past(...Array.from({ length: RECENT_GAMES }, () => 'silver' as const), 'closer');
    expect(memoryFactor(old, 'closer')).toBe(1);
  });

  it('counts only the newest games as recent', () => {
    const edge = past(...Array.from({ length: RECENT_GAMES - 1 }, () => 'silver' as const), 'closer');
    expect(memoryFactor(edge, 'closer')).toBe(RECENT_FACTOR);
  });
});

describe('isFirstTimeTitle', () => {
  it('is true for a registered player whose earlier games never gave the title', () => {
    expect(isFirstTimeTitle(past('silver', undefined), 'closer')).toBe(true);
    expect(isFirstTimeTitle([], 'closer')).toBe(true);
  });

  it('is false once an earlier game gave the title, however long ago', () => {
    const old = past(...Array.from({ length: RECENT_GAMES }, () => 'silver' as const), 'closer');
    expect(isFirstTimeTitle(old, 'closer')).toBe(false);
  });

  it('is false for a guest or a team, which have no history to be first in', () => {
    expect(isFirstTimeTitle(undefined, 'closer')).toBe(false);
  });
});
