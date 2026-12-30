import { describe, expect, it } from '@jest/globals';
import { TILE_SCENES } from '@/features/home/utils/tileScenes';
import { themeList } from '@/theme/themes';

describe('TILE_SCENES', () => {
  it.each(themeList.map((th) => th.id))('gives %s its own scene on each tile', (id) => {
    // Jest's asset transformer stands a bundled file in as its own path.
    const file = (name: string): unknown => ({ testUri: expect.stringMatching(new RegExp(`/themes/${id}/${name}\\.webp$`)) });

    expect(TILE_SCENES[id]).toEqual({ fromGame: file('tile-from-game'), quick: file('tile-quick') });
  });
});
