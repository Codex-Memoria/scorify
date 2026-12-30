import { describe, expect, it } from '@jest/globals';
import type { TitleId } from '@/domain/awards/titleCatalog';
import type { TitleMemory } from '@/domain/awards/titleMemory';
import { playedGameKey } from '@/domain/game/playedGameKey';
import { memoryFactor, NEVER_FACTOR, RECENT_FACTOR, RECENT_GAMES, repeatsLastTitle, titleMemoryOf } from '@/domain/awards/titleMemory';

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

  it('leaves a title received long ago at its plain weight', () => {
    const old = memoryOf(...Array.from({ length: RECENT_GAMES }, () => 'silver' as const), 'closer');
    expect(memoryFactor(old, 'closer')).toBe(1);
  });
});
