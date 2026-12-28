import React from 'react';
import { View } from 'react-native';
import type { SheetLayout } from '@/features/round-entry/yams/utils/sheetLayout';
import { CELL_GAP } from '@/features/round-entry/yams/utils/sheetLayout';
import { useTheme } from '@/theme/ThemeProvider';

/** A row of the whole sheet: its label, then one cell per player. */
export interface YamsSheetRowProps {
  readonly layout: SheetLayout;
  readonly label: React.ReactNode;
  /** Closes the sheet with a heavier rule above the grand total. */
  readonly isStrong?: boolean;
  readonly children: React.ReactNode;
}

/** The label column's start and die-to-name gap, tighter on a narrow sheet: its longest one-word names need the room. */
export function useLabelSpacing({ isNarrow }: Pick<SheetLayout, 'isNarrow'>): { readonly paddingLeft: number; readonly gap: number } {
  const th = useTheme();
  return isNarrow ? { paddingLeft: th.space.sm, gap: th.space.xs } : { paddingLeft: th.space.md, gap: th.space.sm };
}

/** The frame every row of the whole sheet shares, the names' one included, so the columns line up. */
export function YamsSheetRow({ layout, label, isStrong = false, children }: Readonly<YamsSheetRowProps>): React.JSX.Element {
  const th = useTheme();
  const spacing = useLabelSpacing(layout);
  return (
    <View
      accessibilityRole="none"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space[CELL_GAP],
        minHeight: th.size.touch,
        borderTopWidth: isStrong ? th.border.thick : 0,
        borderTopColor: th.colors.text,
      }}
    >
      <View style={[layout.label, { flexDirection: 'row', alignItems: 'center', ...spacing }]}>{label}</View>
      {children}
    </View>
  );
}
