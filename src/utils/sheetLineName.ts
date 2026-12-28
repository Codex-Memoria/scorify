import { isSheetLineKey } from '@/domain/game/sheetLines';
import type { SheetLine } from '@/domain/game/types';
import type { Dict } from '@/i18n';

/** What a line of the end-of-game sheet is called: the user's word for it, else the dictionary's. */
export function sheetLineName(tr: Dict, line: Readonly<SheetLine>): string {
  // The decoder refuses a line with neither a name nor a known id.
  return line.name ?? (isSheetLineKey(line.id) ? tr.sheetLines[line.id] : line.id);
}
