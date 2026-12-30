import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import { jsxElements, tsxSources } from '@/test/jsxSource';

const SRC = join(__dirname, '..');

describe('radio groups', () => {
  // A screen reader says a group's name as it enters it; without one, the choices come unexplained.
  it('are named', () => {
    const unnamed = tsxSources(SRC).flatMap((path) => unnamedGroups(readFileSync(path, 'utf8')).map((line) => `${relative(SRC, path)}:${line}`));

    expect(unnamed).toEqual([]);
  });
});

/** The lines of the JSX elements in `source` that are radio groups without a name. */
function unnamedGroups(source: string): number[] {
  return jsxElements(source)
    .filter(({ attributes }) => [attributes.get('accessibilityRole'), attributes.get('role')].includes('"radiogroup"'))
    .filter(({ attributes }) => !attributes.has('accessibilityLabel') && !attributes.has('aria-label'))
    .map(({ line }) => line);
}
