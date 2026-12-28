import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Image } from 'react-native';
import { TEST_IMAGE_SIZE } from '@/test/resolveAssetSource.mock';
import { themeList } from '@/theme/themes';
import { BRAND_PALETTE, SCORIFY_SYMBOL_ASPECT } from '@/ui/brand/symbolGeometry';
import { emblemAspect, THEME_EMBLEMS } from '@/ui/brand/themeEmblems';

const PICTURE_THEMES = themeList.map((th) => th.id).filter((id) => id !== 'classic' && id !== 'contrast');

afterEach(() => {
  jest.restoreAllMocks();
});

describe('THEME_EMBLEMS', () => {
  it.each(PICTURE_THEMES)('gives %s its own picture', (id) => {
    // Jest's asset transformer stands a bundled file in as its own path.
    const image = { testUri: expect.stringMatching(new RegExp(`/themes/${id}/logo\\.webp$`)) };

    expect(THEME_EMBLEMS[id]).toEqual({ kind: 'picture', image });
  });

  it('draws the symbol on the two others, each in its own colours', () => {
    expect(THEME_EMBLEMS.classic).toEqual({ kind: 'symbol', palette: BRAND_PALETTE });
    expect(THEME_EMBLEMS.contrast).toEqual({ kind: 'symbol', palette: expect.not.objectContaining(BRAND_PALETTE) });
  });
});

describe('emblemAspect', () => {
  it('is the symbol’s own, or the one of the picture’s file', () => {
    expect(emblemAspect(THEME_EMBLEMS.classic)).toBe(SCORIFY_SYMBOL_ASPECT);
    expect(emblemAspect(THEME_EMBLEMS.toys)).toBeCloseTo(TEST_IMAGE_SIZE.width / TEST_IMAGE_SIZE.height);
  });

  it.each([
    ['no width', { width: 0, height: 100 }],
    ['no height', { width: 100, height: 0 }],
    ['an unknown size', { width: Number.NaN, height: Number.NaN }],
  ])('refuses a picture with %s', (_name, size) => {
    jest.spyOn(Image, 'resolveAssetSource').mockReturnValue({ uri: 'logo.webp', scale: 1, ...size });

    expect(() => emblemAspect(THEME_EMBLEMS.toys)).toThrow(/needs a size/);
  });

  it('refuses a picture Metro does not know', () => {
    jest.spyOn(Image, 'resolveAssetSource').mockReturnValue(undefined);

    expect(() => emblemAspect(THEME_EMBLEMS.toys)).toThrow(/needs a size/);
  });
});
