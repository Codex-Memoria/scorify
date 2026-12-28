import type { NameOf } from '@/domain/game/participants';
import type { RefusedBox } from '@/features/round-entry/lines/utils/lineSheet';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { FinalTotals } from '@/features/round-entry/utils/finalScore';
import { finalVerdict } from '@/features/round-entry/utils/finalScore';
import type { Dict } from '@/i18n';
import { sheetBoxName } from '@/utils/sheetLineName';

/** The refused box first, by its line and seat, then what a sheet of totals says. */
export function lineSheetVerdict(tr: Dict, name: NameOf, totals: FinalTotals, refused: RefusedBox | undefined): DealVerdictView {
  if (refused) {
    const where = tr.finalScore.boxA11y(sheetBoxName(tr, refused.box), name(refused.participant));

    return { text: tr.common.labelled(where, tr.errors[refused.error]), tone: 'danger' };
  }

  return finalVerdict(tr, name, totals);
}
