import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Image } from 'react-native';
import { TEST_IMAGE_SIZE } from '@/test/resolveAssetSource.mock';
import { SCORIFY_SYMBOL_ASPECT } from '@/ui/brand/symbolGeometry';
import { emblemAspect, THEME_EMBLEMS } from '@/ui/brand/themeEmblems';

afterEach(() => {
  jest.restoreAllMocks();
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
