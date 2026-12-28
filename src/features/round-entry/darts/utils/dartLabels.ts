import type { Dart } from '@/domain/game/types';
import { BULL } from '@/domain/rulesets/darts/darts';
import type { Dict } from '@/i18n';

/** A dart as the board writes it: « T20 », « D12 », « 16 », « 25 », « Bull » for the bullseye, « 0 » for a miss. */
export function dartLabel(tr: Dict, dart: Dart): string {
  if (dart.sector === BULL && dart.ring === 'double') return tr.darts.short.bullseye;
  if (dart.ring === 'single') return String(dart.sector);
  return tr.darts.short[dart.ring](dart.sector);
}

/** A dart read aloud: « Triple 20 », « Bull 50 », « À côté ». */
export function dartName(tr: Dict, dart: Dart): string {
  const { names } = tr.darts;
  if (dart.sector === 0) return names.miss;
  if (dart.sector === BULL) return dart.ring === 'double' ? names.bullseye : names.outerBull;
  return names[dart.ring](dart.sector);
}
