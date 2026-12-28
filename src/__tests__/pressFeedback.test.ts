import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import { jsxElements, tsxSources } from '@/test/jsxSource';

const SRC = join(__dirname, '..');
/** It passes the look its caller gives, which the callers are checked for. */
const WRAPPER = join(SRC, 'ui/buttons/Pressable.tsx');

describe('pressable views', () => {
  // A tap answers on screen: through Tappable or TextLink, or a Pressable that draws its pressed or chosen state
  // or declares one a screen reader announces.
  it('show that they are pressed', () => {
    const silent = tsxSources(SRC)
      .filter((path) => path !== WRAPPER)
      .flatMap((path) => silentPresses(readFileSync(path, 'utf8')).map((line) => `${relative(SRC, path)}:${line}`));

    expect(silent).toEqual([]);
  });
});

describe('the silent press detector', () => {
  it('flags a Pressable that draws neither its pressed nor its chosen state', () => {
    const source = [
      'const a = <Pressable onPress={go} style={{ minHeight: 44 }} />;',
      'const b = <Pressable onPress={go} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })} />;',
      'const c = <Pressable accessibilityRole="radio" accessibilityState={{ checked: on }} />;',
      'const d = <Pressable onPress={close} accessible={false} />;',
      'const e = <Tappable onPress={go} accessibilityRole="button" />;',
    ].join('\n');

    expect(silentPresses(source)).toEqual([1]);
  });
});

/**
 * The lines of the Pressables of `source` with no pressed or chosen state; one that is no
 * accessibility element (a backdrop, a coin that flips) answers by what it does.
 */
function silentPresses(source: string): number[] {
  return jsxElements(source)
    .filter(({ tag }) => tag === 'Pressable')
    .filter(({ attributes }) => {
      const drawn = `${attributes.get('style') ?? ''}${attributes.get('accessibilityState') ?? ''}`;
      return !/\bpressed\b|\bchecked\b|\bselected\b/.test(drawn) && attributes.get('accessible') !== '{false}';
    })
    .map(({ line }) => line);
}
