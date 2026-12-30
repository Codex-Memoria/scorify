import { describe, expect, it } from '@jest/globals';
import { reachesNameLimit, SEAT_NAME_MAX_LENGTH } from '@/domain/game/playerNames';

describe('name input limit', () => {
  const atLimit = 'x'.repeat(SEAT_NAME_MAX_LENGTH);

  it('is not reached again while the name stays at or over it, nor while it is under', () => {
    expect(reachesNameLimit(atLimit, atLimit + 'y')).toBe(false);
    expect(reachesNameLimit(atLimit + 'yyyy', atLimit + 'yyy')).toBe(false);
    expect(reachesNameLimit('Ana', 'Anaïs')).toBe(false);
  });
});
