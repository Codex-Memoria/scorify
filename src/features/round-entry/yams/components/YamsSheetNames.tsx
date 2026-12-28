import React from 'react';
import { View } from 'react-native';
import Animated, { scrollTo, useAnimatedReaction, useAnimatedRef } from 'react-native-reanimated';
import { YamsPlayerHead } from '@/features/round-entry/yams/components/YamsPlayerHead';
import { YamsSheetRow } from '@/features/round-entry/yams/components/YamsSheetRow';
import type { YamsTable } from '@/features/round-entry/yams/hooks/useYamsTable';
import type { SheetColumn } from '@/features/round-entry/yams/utils/sheetCells';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Body } from '@/ui/typography/Body';

/** The players' columns, and the table their names head. */
export interface YamsSheetNamesProps {
  readonly columns: readonly SheetColumn[];
  readonly table: YamsTable;
}

interface ColumnNameProps {
  readonly column: SheetColumn;
  readonly isNarrow: boolean;
}

interface FollowingScrollProps {
  readonly table: YamsTable;
  readonly children: React.ReactNode;
}

/** The top of the sheet's card: whose column is whose. Pinned, it stays above the rows down to the totals. */
export function YamsSheetNames({ columns, table }: Readonly<YamsSheetNamesProps>): React.JSX.Element {
  const tr = useT();
  const th = useTheme();
  const label = (
    <Body size="small" weight="bold" muted>
      {tr.yams.sheet}
    </Body>
  );
  return (
    // The page's colour behind the rounded corners hides the rows that pass under them.
    <View style={{ backgroundColor: th.colors.bg, overflow: 'hidden' }}>
      <Card
        style={{
          overflow: 'hidden',
          paddingVertical: th.space.xs,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          borderBottomWidth: th.border.regular,
          borderBottomColor: th.colors.border,
        }}
      >
        <FollowingScroll table={table}>
          <View style={{ paddingRight: th.space.sm }}>
            <YamsSheetRow layout={table.layout} label={label}>
              {columns.map((column) => (
                <View key={column.seat.id} style={[table.layout.cell, { alignItems: 'center' }]}>
                  <ColumnName column={column} isNarrow={table.layout.isNarrow} />
                </View>
              ))}
            </YamsSheetRow>
          </View>
        </FollowingScroll>
      </Card>
    </View>
  );
}

/** A narrow column cuts its name short: the avatar stands for the player, the name one touch away. */
function ColumnName({ column, isNarrow }: Readonly<ColumnNameProps>): React.JSX.Element {
  if (isNarrow) return <YamsPlayerHead seat={column.seat} name={column.name} />;
  return (
    <Body size="small" weight="bold" numberOfLines={1}>
      {column.name}
    </Body>
  );
}

function FollowingScroll({ table, children }: Readonly<FollowingScrollProps>): React.JSX.Element {
  if (!table.layout.isScrolled) return <>{children}</>;
  return <SidewaysFollower table={table}>{children}</SidewaysFollower>;
}

/** Scrolled by the rows alone, on the UI thread: a scroll view, not a translation, so a touched avatar is measured where it is seen. */
function SidewaysFollower({ table, children }: Readonly<FollowingScrollProps>): React.JSX.Element {
  const { sidewaysPt } = table;
  const scroller = useAnimatedRef<Animated.ScrollView>();
  useAnimatedReaction(
    () => sidewaysPt.get(),
    (xPt) => scrollTo(scroller, xPt, 0, false)
  );
  return (
    <Animated.ScrollView ref={scroller} horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false}>
      {children}
    </Animated.ScrollView>
  );
}
