import { useState } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useSharedValue } from 'react-native-reanimated';
import type { SheetLayout } from '@/features/round-entry/yams/utils/sheetLayout';
import { CELL_GAP, sheetLayoutOf } from '@/features/round-entry/yams/utils/sheetLayout';
import { useTheme } from '@/theme/ThemeProvider';
import { useTextScale } from '@/ui/layout/useTextScale';

/** What the names and the rows of the whole sheet share, two views of the page that must stay in line. */
export interface YamsTable {
  readonly layout: SheetLayout;
  readonly onWidth: (widthPt: number) => void;
  /** How far the rows are scrolled sideways, which the names follow. */
  readonly sidewaysPt: SharedValue<number>;
}

/** The columns of a sheet of `players`, once the width it has is known. */
export function useYamsTable(players: number): YamsTable {
  const th = useTheme();
  const [widthPt, setWidthPt] = useState(0);
  const sidewaysPt = useSharedValue(0);
  const textScale = useTextScale();

  return { layout: sheetLayoutOf({ players, widthPt, gapPt: th.space[CELL_GAP], textScale }), onWidth: setWidthPt, sidewaysPt };
}
