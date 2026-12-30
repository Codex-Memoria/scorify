import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import { jsxElements, tsxSources } from '@/test/jsxSource';

const SRC = join(__dirname, '..');
/** The layout views that are no accessibility element unless told so. */
const CONTAINERS = new Set(['View', 'Row', 'Column']);
/** Roles a container keeps while its children stay elements of their own: a group of options names them. */
const GROUP_ROLES = new Set(['"radiogroup"', '"list"', '"tablist"', '"menu"']);

describe('labelled containers', () => {
  // iOS reads a view's label or header role only when the view is an accessibility element.
  it('are accessibility elements', () => {
    const lost = tsxSources(SRC).flatMap((path) => lostLabels(readFileSync(path, 'utf8')).map((line) => `${relative(SRC, path)}:${line}`));

    expect(lost).toEqual([]);
  });
});

/** Whether `role`, as written in the source, is one that names a group of elements. */
const isGroup = (role: string | undefined): boolean => role !== undefined && GROUP_ROLES.has(role);

/** The lines of the containers in `source` whose label or header role no screen reader on iOS would read. */
function lostLabels(source: string): number[] {
  return jsxElements(source)
    .filter(({ tag, attributes }) => {
      if (!CONTAINERS.has(tag) || attributes.has('accessible')) return false;
      const role = attributes.get('accessibilityRole');
      return role === '"header"' || (attributes.has('accessibilityLabel') && !isGroup(role));
    })
    .map(({ line }) => line);
}
