import { describe, expect, it } from '@jest/globals';
import type { TitleId } from '@/domain/awards/titleCatalog';
import type { TitleMemory } from '@/domain/awards/titleMemory';
import { playedGameKey } from '@/domain/game/playedGameKey';
import {
  isFirstTimeTitle,
  memoryFactor,
  NEVER_FACTOR,
  RECENT_FACTOR,
  RECENT_GAMES,
  repeatsLastTitle,
  titleMemoryOf,
} from '@/domain/awards/titleMemory';

/** What a player remembers of earlier games, newest first, each giving the title at the same place of `titles` (undefined for none). */
const memoryOf = (...titles: (TitleId | undefined)[]): TitleMemory | undefined =>
  titleMemoryOf(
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
    }))
  );

describe('repeatsLastTitle', () => {
  it('reads the title of the newest game only', () => {
    expect(repeatsLastTitle(memoryOf('closer', 'silver'), 'closer')).toBe(true);
    expect(repeatsLastTitle(memoryOf('silver', 'closer'), 'closer')).toBe(false);
  });

  it('has nothing to repeat for a first game, a game without a title, a guest or a team', () => {
    expect(repeatsLastTitle(memoryOf(), 'closer')).toBe(false);
    expect(repeatsLastTitle(memoryOf(undefined, 'closer'), 'closer')).toBe(false);
    expect(repeatsLastTitle(titleMemoryOf(undefined), 'closer')).toBe(false);
  });
});

describe('memoryFactor', () => {
  it('has no memory for a guest or a team', () => {
    expect(memoryFactor(titleMemoryOf(undefined), 'closer')).toBe(1);
  });

  it('boosts a title the player never received', () => {
    expect(memoryFactor(memoryOf('silver', 'bronze', undefined), 'closer')).toBe(NEVER_FACTOR);
    expect(memoryFactor(memoryOf(), 'closer')).toBe(NEVER_FACTOR);
  });

  it('weighs a title received in the recent games less', () => {
    expect(memoryFactor(memoryOf('silver', 'closer'), 'closer')).toBe(RECENT_FACTOR);
  });

  it('weighs a title received several times lately less each time', () => {
    expect(memoryFactor(memoryOf('closer', 'silver', 'closer'), 'closer')).toBe(RECENT_FACTOR ** 2);
  });

  it('leaves a title received long ago at its plain weight', () => {
    const old = memoryOf(...Array.from({ length: RECENT_GAMES }, () => 'silver' as const), 'closer');
    expect(memoryFactor(old, 'closer')).toBe(1);
  });

  it('counts only the newest games as recent', () => {
    const edge = memoryOf(...Array.from({ length: RECENT_GAMES - 1 }, () => 'silver' as const), 'closer');
    expect(memoryFactor(edge, 'closer')).toBe(RECENT_FACTOR);
  });
});

describe('isFirstTimeTitle', () => {
  it('is true for a registered player whose earlier games never gave the title', () => {
    expect(isFirstTimeTitle(memoryOf('silver', undefined), 'closer')).toBe(true);
    expect(isFirstTimeTitle(memoryOf(), 'closer')).toBe(true);
  });

  it('is false once an earlier game gave the title, however long ago', () => {
    const old = memoryOf(...Array.from({ length: RECENT_GAMES }, () => 'silver' as const), 'closer');
    expect(isFirstTimeTitle(old, 'closer')).toBe(false);
  });

  it('is false for a guest or a team, which have no history to be first in', () => {
    expect(isFirstTimeTitle(titleMemoryOf(undefined), 'closer')).toBe(false);
  });
});
