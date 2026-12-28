import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import { codeSources } from '@/test/jsxSource';

const SRC = join(__dirname, '..');

/**
 * Reanimated gives every animation, entering and exiting ones included, `ReduceMotion.System`
 * unless told otherwise: with the phone set to reduce motion they jump to their end. These are the
 * ways around it.
 */
const BYPASSES: readonly { readonly name: string; readonly pattern: RegExp }[] = [
  { name: 'ReduceMotion.Never', pattern: /ReduceMotion\.Never/ },
  { name: 'LayoutAnimation', pattern: /\bLayoutAnimation\b/ },
  { name: 'Animated from react-native', pattern: /import\s*\{[^}]*\bAnimated\b[^}]*\}\s*from\s*'react-native'/ },
  { name: 'setInterval', pattern: /\bsetInterval\(/ },
];

describe('reduced motion', () => {
  it('is honoured by every animation, none bypassing the phone’s setting', () => {
    const found = codeSources(SRC).flatMap((path) => {
      const source = readFileSync(path, 'utf8');
      return BYPASSES.filter(({ pattern }) => pattern.test(source)).map(({ name }) => `${relative(SRC, path)}: ${name}`);
    });

    expect(found).toEqual([]);
  });
});
