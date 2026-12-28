import { describe, expect, it } from '@jest/globals';
import { Image } from 'react-native';
import { TEST_IMAGE_SIZE } from '@/test/resolveAssetSource.mock';

describe('asset resolution in tests', () => {
  it('gives a bundled theme image a fixed size, which the Jest asset transformer leaves out', () => {
    const resolved = Image.resolveAssetSource(require('@/assets/themes/ancient/logo.webp'));

    expect(resolved).toMatchObject({ testUri: expect.any(String), ...TEST_IMAGE_SIZE });
  });

  it('keeps the size a source already has', () => {
    const source = { uri: 'logo.png', width: 300, height: 120 };

    expect(Image.resolveAssetSource(source)).toEqual(source);
  });
});
