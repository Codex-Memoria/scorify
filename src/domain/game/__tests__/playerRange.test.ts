import { describe, expect, it } from '@jest/globals';
import { isPlayableRange, MAX_PLAYERS } from '@/domain/game/playerRange';

describe('player range', () => {
  it('is playable from one seat up to the limit, the fewest no more than the most', () => {
    expect(isPlayableRange({ minPlayers: 1, maxPlayers: MAX_PLAYERS })).toBe(true);
    expect(isPlayableRange({ minPlayers: 0, maxPlayers: 4 })).toBe(false);
    expect(isPlayableRange({ minPlayers: 5, maxPlayers: 4 })).toBe(false);
    expect(isPlayableRange({ minPlayers: 2, maxPlayers: MAX_PLAYERS + 1 })).toBe(false);
    expect(isPlayableRange({ minPlayers: 2, maxPlayers: 4.5 })).toBe(false);
  });
});
