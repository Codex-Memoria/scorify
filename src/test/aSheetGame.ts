import type { RunningGame, SheetLine } from '@/domain/game/types';
import { aGame } from './aGame';

/** Two added lines, the first of which the dictionaries name, and one subtracted line. */
export const SHEET_LINES: readonly SheetLine[] = [{ id: 'trees' }, { id: 'custom-1', name: 'Bonus' }, { id: 'penalties', subtracts: true }];

/** A running game of two guests, a and b, scored once at the end on SHEET_LINES. */
export function aSheetGame(rules: Parameters<typeof aGame>[0] = {}): RunningGame {
  return aGame({ guests: ['a', 'b'], ...rules, rules: { finalScoring: true, allowNegative: true, sheetLines: SHEET_LINES, ...rules.rules } });
}
