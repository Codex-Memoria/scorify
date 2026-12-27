import { describe, expect, it } from '@jest/globals';
import { classic, playerColor } from '@/theme/themes';

describe('playerColor', () => {
  it('wraps a palette place around the theme palette, negative places included', () => {
    const n = classic.colors.players.length;

    expect(playerColor(classic, n + 1)).toBe(playerColor(classic, 1));
    expect(playerColor(classic, -1)).toBe(playerColor(classic, n - 1));
  });

  it('refuses a theme without player colours', () => {
    const bare = { ...classic, colors: { ...classic.colors, players: [] } };

    expect(() => playerColor(bare, 0)).toThrow('has no player colours');
  });
});
