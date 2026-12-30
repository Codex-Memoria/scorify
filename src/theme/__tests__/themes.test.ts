import { describe, expect, it } from '@jest/globals';
import { PALETTE_SIZE } from '@/domain/game/colors';
import { themeList } from '@/theme/themes';

describe('themes', () => {
  it('have a colour for each place of a player palette', () => {
    const uneven = themeList.filter(({ colors }) => colors.players.length !== PALETTE_SIZE).map(({ id }) => id);

    expect(uneven).toEqual([]);
  });
});
