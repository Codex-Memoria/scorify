import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { TILE_SCENES } from '@/features/home/utils/tileScenes';
import type { ThemeId } from '@/theme/theme.types';
import { themeList } from '@/theme/themes';

const THEMES = join(__dirname, '../../../../assets/themes');

/** The heaviest a scene may be: every theme's two ship in the app, whichever one is used. */
const MAX_BYTES = 320 * 1024;

/** Where a WebP names its format, and where each format writes its 14-bit sizes. */
const FORMAT_AT = 12;
const LOSSY_SIZES_AT = 26;
const LOSSLESS_SIZES_AT = 21;
const SIZE_BITS = 0x3fff;

/** The size of a WebP in pixels; Jest gives every asset the same stand-in size, so it is read from the file. */
function webpSize(file: Buffer): { width: number; height: number } {
  const format = file.toString('latin1', FORMAT_AT, FORMAT_AT + 4);
  if (format === 'VP8 ') return { width: file.readUInt16LE(LOSSY_SIZES_AT) & SIZE_BITS, height: file.readUInt16LE(LOSSY_SIZES_AT + 2) & SIZE_BITS };
  if (format !== 'VP8L') throw new Error(`Not a plain WebP: ${format}`);
  // Lossless, each size is written one less than it is.
  const sizes = file.readUInt32LE(LOSSLESS_SIZES_AT);

  return { width: (sizes & SIZE_BITS) + 1, height: ((sizes >>> 14) & SIZE_BITS) + 1 };
}

/** The files of a theme's two scenes. */
const filesOf = (id: ThemeId): Buffer[] => ['tile-from-game', 'tile-quick'].map((name) => readFileSync(join(THEMES, id, `${name}.webp`)));

describe('TILE_SCENES', () => {
  it.each(themeList.map((th) => th.id))('gives %s its own scene on each tile', (id) => {
    // Jest's asset transformer stands a bundled file in as its own path.
    const file = (name: string): unknown => ({ testUri: expect.stringMatching(new RegExp(`/themes/${id}/${name}\\.webp$`)) });

    expect(TILE_SCENES[id]).toEqual({ fromGame: file('tile-from-game'), quick: file('tile-quick') });
  });

  it.each(themeList.map((th) => th.id))('draws %s in 1152 by 576 pixels, twice as wide as tall', (id) => {
    const sizes = filesOf(id).map(webpSize);

    expect(sizes).toEqual([
      { width: 1152, height: 576 },
      { width: 1152, height: 576 },
    ]);
  });

  it.each(themeList.map((th) => th.id))('keeps the scenes of %s light enough to ship with every other', (id) => {
    expect(filesOf(id).filter((file) => file.length > MAX_BYTES)).toEqual([]);
  });
});
