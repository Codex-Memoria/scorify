import { jest } from '@jest/globals';
import type { Image } from 'react-native';

type ResolveAssetSource = typeof Image.resolveAssetSource;

/** Jest's asset transformer gives an image no size, which Metro reads from the file; non-square so a swapped width and height shows. */
export const TEST_IMAGE_SIZE = { width: 136, height: 144 } as const;

const real = jest.requireActual<{ default: ResolveAssetSource }>('react-native/Libraries/Image/resolveAssetSource').default;

/** React Native's resolver, which also gives a size to a source that has none. */
const resolveAssetSource: ResolveAssetSource = (source) => {
  const resolved = real(source);
  if (resolved == null || ((resolved.width ?? 0) > 0 && (resolved.height ?? 0) > 0)) return resolved;
  return { ...resolved, ...TEST_IMAGE_SIZE };
};

export default Object.assign(resolveAssetSource, real);
