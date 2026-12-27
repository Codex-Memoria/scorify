import { describe, expect, it } from '@jest/globals';
import { PALETTE_SIZE } from '@/domain/game/colors';
import { themeList, themes } from '@/theme/themes';

describe('themes', () => {
  it('carry the id they are listed under, which the base theme they spread would otherwise give as classic', () => {
    const misnamed = Object.entries(themes)
      .filter(([key, theme]) => theme.id !== key)
      .map(([key]) => key);

    expect(misnamed).toEqual([]);
  });

  it('have a colour for each place of a player palette', () => {
    const uneven = themeList.filter(({ colors }) => colors.players.length !== PALETTE_SIZE).map(({ id }) => id);

    expect(uneven).toEqual([]);
  });
});
