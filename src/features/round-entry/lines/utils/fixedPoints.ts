import { KINGDOMINO_BONUSES } from '@/catalog/scoring/kingdomino.reminder';
import type { SheetLine } from '@/domain/game/types';

const FIXED_POINTS: ReadonlyMap<string, number> = new Map(Object.entries(KINGDOMINO_BONUSES));

/** What `line` is worth when it is earned whole or not at all, which a tick says; undefined for a line to type, or one the player renamed. */
export function fixedPointsOf(line: Pick<SheetLine, 'id' | 'name'>): number | undefined {
  return line.name === undefined ? FIXED_POINTS.get(line.id) : undefined;
}
