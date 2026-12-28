import { describe, expect, it } from '@jest/globals';
import { readdirSync, readFileSync, statSync } from 'fs';
import { join, relative } from 'path';

const SRC = join(__dirname, '..');
/** Layouts are exempt: they export their navigator plus the `ErrorBoundary` Expo Router reads from the same module. */
const LAYOUT = /^app\/(.+\/)?_layout\.tsx$/;
/** A PascalCase function, constant or class exported from a module: a component, not a SCREAMING_CASE value. */
const EXPORTED_COMPONENT = /^export (?:default )?(?:function|const|class) ([A-Z]\w*[a-z]\w*)\b/gm;

describe('component files', () => {
  // One exported component per file, its private parts below it (decision 0007).
  it('export at most one component each', () => {
    const crowded = tsxFiles(SRC)
      .map((path) => relative(SRC, path))
      .filter((path) => !LAYOUT.test(path))
      .flatMap((path) => {
        const names = exportedComponents(readFileSync(join(SRC, path), 'utf8'));
        return names.length > 1 ? [`${path}: ${names.join(', ')}`] : [];
      });

    expect(crowded).toEqual([]);
  });
});

describe('the exported component counter', () => {
  it('counts exported components, leaving out private ones, types and constants', () => {
    const source = [
      'export function SeatCard() {}',
      'export const SeatBand = () => null;',
      'export default function SeatScreen() {}',
      'export const MAX_SEATS = 8;',
      'export interface SeatCardProps {}',
      'function SeatDot() {}',
    ].join('\n');

    expect(exportedComponents(source)).toEqual(['SeatCard', 'SeatBand', 'SeatScreen']);
  });
});

function exportedComponents(source: string): string[] {
  return [...source.matchAll(EXPORTED_COMPONENT)].flatMap(([, name]) => (name === undefined ? [] : [name]));
}

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return tsxFiles(path);
    return name.endsWith('.tsx') ? [path] : [];
  });
}
