import type { SheetLine } from '@/domain/game/types';
import type { CatalogExpansion } from './types';

/** Whether a sheet of `lines` is counted with `expansion`: nothing else says so (decision 0042). */
export function isPlayedWith(lines: readonly SheetLine[], expansion: CatalogExpansion): boolean {
  const added = idsOf(expansion.lines);

  return lines.some(({ id }) => added.has(id));
}

/** `lines` with those of `expansion`, in place of the ones it replaces or after the game's own. */
export function withExpansion(lines: readonly SheetLine[], expansion: CatalogExpansion): readonly SheetLine[] {
  return isPlayedWith(lines, expansion) ? lines : swapLines(lines, expansion.replaces ?? [], expansion.lines);
}

/** `lines` without those of `expansion`, the ones it replaces back in their place. */
export function withoutExpansion(lines: readonly SheetLine[], expansion: CatalogExpansion): readonly SheetLine[] {
  return isPlayedWith(lines, expansion) ? swapLines(lines, expansion.lines, expansion.replaces ?? []) : lines;
}

/** `lines` with `added` where the first of `removed` was, or at the end when none was there. */
function swapLines(lines: readonly SheetLine[], removed: readonly SheetLine[], added: readonly SheetLine[]): SheetLine[] {
  const gone = idsOf(removed);
  const first = lines.findIndex(({ id }) => gone.has(id));
  const place = first === -1 ? lines.length : first;

  return [...lines.slice(0, place), ...added, ...lines.slice(place).filter(({ id }) => !gone.has(id))];
}

function idsOf(lines: readonly SheetLine[]): ReadonlySet<string> {
  return new Set(lines.map(({ id }) => id));
}
