import { describe, expect, it } from '@jest/globals';
import { classic, playerColor } from '@/theme/themes';

describe('playerColor', () => {
  it('refuses a theme without player colours', () => {
    const bare = { ...classic, colors: { ...classic.colors, players: [] } };

    expect(() => playerColor(bare, 0)).toThrow('has no player colours');
  });
});
