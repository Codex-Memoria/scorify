import type { SheetBox } from '@/domain/game/sheetLines';
import { isSheetLineKey } from '@/domain/game/sheetLines';
import type { SheetLine } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { isPresent } from '@/lib/list';

/** The lines Cascadia counts in two boxes, the size of the largest area then its bonus. */
const HABITATS: ReadonlySet<string> = new Set(['mountains', 'forests', 'prairies', 'wetlands', 'rivers']);

/** The cards across a Château Combo tableau. */
const TABLEAU_WIDTH = 3;

/** What a line of the end-of-game sheet is called: the user's word for it, else the dictionary's. */
export function sheetLineName(tr: Dict, line: Readonly<SheetLine>): string {
  // The decoder refuses a line with neither a name nor a known id.
  return line.name ?? (isSheetLineKey(line.id) ? tr.sheetLines[line.id] : line.id);
}

/** What a line that takes a count multiplies it by, « nombre × 3 pts »; undefined for a line that takes points. */
export function countNote(tr: Dict, { pointsEach }: Readonly<SheetLine>): string | undefined {
  return pointsEach === undefined ? undefined : tr.finalScore.counted(tr.common.points(pointsEach));
}

/** What a box is called: its line, which of its boxes when the line has several, and that it takes a count where it does. */
export function sheetBoxName(tr: Dict, box: Readonly<Pick<SheetBox, 'line' | 'rank'>>): string {
  return [rankedName(tr, box), countNote(tr, box.line)].filter(isPresent).join(', ');
}

/** The name of a box's line, and which of its boxes when the line has several. */
function rankedName(tr: Dict, box: Readonly<Pick<SheetBox, 'line' | 'rank'>>): string {
  const name = sheetLineName(tr, box.line);
  if ((box.line.boxes ?? 1) === 1) return name;
  const part = boxPart(tr, box);

  return part === undefined ? `${name} ${box.rank}` : `${name}, ${part}`;
}

/** What sets a box apart where its rank would say nothing: a Cascadia habitat's size or bonus, a card's place in the tableau. */
function boxPart(tr: Dict, { line, rank }: Readonly<Pick<SheetBox, 'line' | 'rank'>>): string | undefined {
  if (HABITATS.has(line.id)) return rank === 1 ? tr.finalScore.boxSize : tr.finalScore.boxBonus;
  if (line.id === 'tableauCards') return tr.finalScore.boxSpot(Math.ceil(rank / TABLEAU_WIDTH), ((rank - 1) % TABLEAU_WIDTH) + 1);

  return undefined;
}
