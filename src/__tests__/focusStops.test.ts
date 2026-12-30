import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import { jsxElements, tsxSources } from '@/test/jsxSource';

const SRC = join(__dirname, '..');

describe('pressables hidden from screen readers', () => {
  // A Pressable stays a TalkBack and keyboard focus stop unless focusable is false, whatever accessible says.
  it('are not focus stops', () => {
    const stops = tsxSources(SRC).flatMap((path) => focusStops(readFileSync(path, 'utf8')).map((line) => `${relative(SRC, path)}:${line}`));

    expect(stops).toEqual([]);
  });
});

/** The lines of the pressables in `source` that opt out of accessibility but can still take focus. */
function focusStops(source: string): number[] {
  return jsxElements(source)
    .filter(({ tag, attributes }) => tag === 'Pressable' && attributes.get('accessible') === '{false}' && attributes.get('focusable') !== '{false}')
    .map(({ line }) => line);
}
