import type { Dart } from '@/domain/game/types';
import { sectorIndex } from '@/domain/rulesets/darts/board';
import type { DartboardColors, PlayerColor } from '@/theme/theme.types';

/** A segment's colours as on a real board: 20 and every other sector dark with red rings, the others light with green rings. */
export function segmentColor(board: DartboardColors, sector: number, ring: Dart['ring']): PlayerColor {
  const isDark = sectorIndex(sector) % 2 === 0;
  if (ring === 'single') return isDark ? board.dark : board.light;
  return isDark ? board.red : board.green;
}
