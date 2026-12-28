import { describe, expect, it } from '@jest/globals';
import { DomainError } from '@/domain/errors';
import {
  canAddLine,
  namedLines,
  usesFinalSheet,
  withLineAdded,
  withLineMoved,
  withLineNamed,
  withLineSubtracting,
  withoutLine,
} from '@/domain/game/sheetComposition';
import { MAX_SHEET_BOXES } from '@/domain/game/sheetLines';
import type { SheetLine } from '@/domain/game/types';

const LINES: readonly SheetLine[] = [{ id: 'trees' }, { id: 'custom-2', name: 'Bonus' }, { id: 'penalties', subtracts: true }];
const ids = (lines: readonly SheetLine[]) => lines.map((line) => line.id);

describe('usesFinalSheet', () => {
  it('holds for a game scored once, not one a calculator sheet enters', () => {
    expect(usesFinalSheet({ finalScoring: true })).toBe(true);
    expect(usesFinalSheet({ finalScoring: true, calculator: 'uno' })).toBe(false);
    expect(usesFinalSheet({})).toBe(false);
  });
});

describe('composing a sheet', () => {
  it('adds a blank line under an id of its own, up to the most a sheet holds', () => {
    expect(withLineAdded(LINES).at(-1)).toEqual({ id: 'custom-3', name: '' });
    expect(withLineAdded([]).at(-1)).toEqual({ id: 'custom-1', name: '' });
    expect(canAddLine(LINES)).toBe(true);
    expect(canAddLine(Array.from({ length: MAX_SHEET_BOXES }, (_, i) => ({ id: `custom-${i}`, name: 'L' })))).toBe(false);
  });

  it('names a line, takes it off the total and puts it back', () => {
    expect(withLineNamed(LINES, 'trees', 'Sapins')[0]).toEqual({ id: 'trees', name: 'Sapins' });
    expect(withLineSubtracting(LINES, 'trees', true)[0]).toEqual({ id: 'trees', subtracts: true });
    expect(withLineSubtracting(LINES, 'penalties', false)[2]).toEqual({ id: 'penalties' });
  });

  it('moves a line one place, and not past either end', () => {
    expect(ids(withLineMoved(LINES, 'custom-2', -1))).toEqual(['custom-2', 'trees', 'penalties']);
    expect(ids(withLineMoved(LINES, 'custom-2', 1))).toEqual(['trees', 'penalties', 'custom-2']);
    expect(withLineMoved(LINES, 'trees', -1)).toBe(LINES);
    expect(withLineMoved(LINES, 'penalties', 1)).toBe(LINES);
  });

  it('removes a line', () => {
    expect(ids(withoutLine(LINES, 'trees'))).toEqual(['custom-2', 'penalties']);
  });
});

describe('namedLines', () => {
  it('trims names and gives a blanked dictionary line its word back', () => {
    expect(
      namedLines([
        { id: 'trees', name: '  ' },
        { id: 'custom-1', name: ' Bonus ' },
      ])
    ).toEqual([{ id: 'trees' }, { id: 'custom-1', name: 'Bonus' }]);
  });

  it('refuses a line of the user’s with no name', () => {
    expect(() => namedLines([{ id: 'custom-1', name: ' ' }])).toThrow(new DomainError('sheetLineNameRequired'));
  });
});
