import { DomainError } from '@/domain/errors';
import { traitsOf } from './calculators';
import { isSheetLineKey, MAX_SHEET_BOXES, sheetBoxes } from './sheetLines';
import type { Rules, SheetLine } from './types';

/** The longest name a line can be given. */
export const LINE_NAME_MAX_LENGTH = 30;

/** Whether games under `rules` end on the end-of-game sheet: scored once, with no calculator sheet of their own. */
export function usesFinalSheet(rules: Pick<Rules, 'finalScoring' | 'calculator'>): boolean {
  return rules.finalScoring === true && traitsOf(rules).sheet === undefined;
}

/** Whether one more line fits on the sheet. */
export function canAddLine(lines: readonly SheetLine[]): boolean {
  return sheetBoxes(lines).length < MAX_SHEET_BOXES;
}

/** `lines` with a blank one of the user's at the end, under an id no other line has. */
export function withLineAdded(lines: readonly SheetLine[]): SheetLine[] {
  const numbers = lines.map((line) => Number(/^custom-(\d+)$/.exec(line.id)?.[1] ?? 0));

  return [...lines, { id: `custom-${Math.max(0, ...numbers) + 1}`, name: '' }];
}

/** `lines` with line `id` called `name`. */
export function withLineNamed(lines: readonly SheetLine[], id: string, name: string): SheetLine[] {
  return lines.map((line) => (line.id === id ? { ...line, name } : line));
}

/** `lines` with line `id` taken off the total, or added to it, the default, kept as no choice. */
export function withLineSubtracting(lines: readonly SheetLine[], id: string, subtracts: boolean): SheetLine[] {
  return lines.map((line) => {
    if (line.id !== id) return line;
    const { subtracts: _subtracts, ...added } = line;

    return subtracts ? { ...added, subtracts } : added;
  });
}

/** `lines` with line `id` one place up or down, unchanged past either end. */
export function withLineMoved(lines: readonly SheetLine[], id: string, by: -1 | 1): readonly SheetLine[] {
  const from = lines.findIndex((line) => line.id === id);
  const moved = lines[from];
  const to = from + by;
  if (!moved || to < 0 || to >= lines.length) return lines;

  const others = lines.filter((line) => line !== moved);

  return [...others.slice(0, to), moved, ...others.slice(to)];
}

/** `lines` without line `id`. */
export function withoutLine(lines: readonly SheetLine[], id: string): SheetLine[] {
  return lines.filter((line) => line.id !== id);
}

/** Whether `line` still needs a name: one of the user's left blank, a dictionary line falling back on its word. */
export function isUnnamed({ id, name }: Readonly<SheetLine>): boolean {
  return !name?.trim() && !isSheetLineKey(id);
}

/**
 * `lines` as saved: names trimmed, a blanked dictionary line back on its word.
 * @throws DomainError `sheetLineNameRequired` when a line of the user's has no name.
 */
export function namedLines(lines: readonly SheetLine[]): SheetLine[] {
  if (lines.some(isUnnamed)) throw new DomainError('sheetLineNameRequired');

  return lines.map(({ name, ...line }) => {
    const trimmed = name?.trim();

    return trimmed ? { ...line, name: trimmed } : line;
  });
}
