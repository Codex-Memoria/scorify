import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated';
import type { ParticipantId } from '@/domain/game/ids';
import type { YamsBox } from '@/domain/game/types';
import { dieFaceOf, LOWER_BOXES, UPPER_BOXES } from '@/domain/rulesets/yams/yams';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { tintedFrame } from '@/ui/forms/optionFrame';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';
import { YamsDie } from '@/features/round-entry/yams/components/YamsDie';
import { useLabelSpacing, YamsSheetRow } from '@/features/round-entry/yams/components/YamsSheetRow';
import type { YamsTable } from '@/features/round-entry/yams/hooks/useYamsTable';
import type { SheetColumn } from '@/features/round-entry/yams/utils/sheetCells';
import { bonusMark, bonusSpoken, cellState, cellText, cellValueOf } from '@/features/round-entry/yams/utils/sheetCells';
import type { SheetLayout } from '@/features/round-entry/yams/utils/sheetLayout';
import { CELL_GAP } from '@/features/round-entry/yams/utils/sheetLayout';

/** The players' columns, the table they are set in, and what picking a free box does. */
export interface YamsScoreSheetProps {
  readonly columns: readonly SheetColumn[];
  readonly table: YamsTable;
  readonly onPick: (participantId: ParticipantId, box: YamsBox) => void;
}

interface SidewaysScrollProps {
  readonly table: YamsTable;
  readonly children: React.ReactNode;
}

interface SectionHeadingProps {
  readonly layout: SheetLayout;
  readonly text: string;
}

interface BoxRowProps {
  readonly box: YamsBox;
  readonly columns: readonly SheetColumn[];
  readonly layout: SheetLayout;
  readonly onPick: (participantId: ParticipantId, box: YamsBox) => void;
}

interface BoxCellProps {
  readonly box: YamsBox;
  readonly column: SheetColumn;
  readonly layout: SheetLayout;
  readonly onPress: () => void;
}

interface SumRowProps {
  readonly label: string;
  /** A shorter label to write; the full one is still read aloud. */
  readonly shown?: string | undefined;
  readonly texts: readonly string[];
  /** What a screen reader says in place of a text too short to tell. */
  readonly spoken?: readonly string[];
  readonly columns: readonly SheetColumn[];
  readonly layout: SheetLayout;
  readonly isStrong?: boolean;
}

/** The rows a dictionary may shorten. */
type ShortenedRow = YamsBox | 'subtotal' | 'bonus';

/** The short row labels of a narrow sheet, where a long one would take two lines and make its row taller; else none. */
function narrowLabelsOf(tr: Dict, { isNarrow }: SheetLayout): Readonly<Partial<Record<ShortenedRow, string>>> {
  return isNarrow ? tr.yams.narrowLabels : {};
}

/** The Yams score sheet under its players' names: one row per box, one column per player; a free box picks it for this turn. */
export function YamsScoreSheet({ columns, table, onPick }: Readonly<YamsScoreSheetProps>): React.JSX.Element {
  const tr = useT();
  const { layout } = table;
  const totals = columns.map((c) => c.totals);
  const narrow = narrowLabelsOf(tr, layout);
  return (
    <Card style={{ overflow: 'hidden', borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTopWidth: 0 }}>
      <View onLayout={(event) => table.onWidth(event.nativeEvent.layout.width)}>
        <SidewaysScroll table={table}>
          <Column gap={CELL_GAP} paddingBottom="sm" paddingRight="sm">
            <SectionHeading layout={layout} text={tr.yams.upperSection} />
            {UPPER_BOXES.map((box) => (
              <BoxRow key={box} box={box} columns={columns} layout={layout} onPick={onPick} />
            ))}
            <SumRow label={tr.yams.subtotal} shown={narrow.subtotal} texts={totals.map((t) => String(t.upper))} columns={columns} layout={layout} />
            <SumRow
              label={tr.yams.bonusRow}
              shown={narrow.bonus}
              texts={columns.map(bonusMark)}
              spoken={columns.map((c) => bonusSpoken(tr, c))}
              columns={columns}
              layout={layout}
            />
            <SectionHeading layout={layout} text={tr.yams.lowerSection} />
            {LOWER_BOXES.map((box) => (
              <BoxRow key={box} box={box} columns={columns} layout={layout} onPick={onPick} />
            ))}
            {totals.some((t) => t.extraYams > 0) ? (
              <SumRow label={tr.yams.extraYamsRow} texts={totals.map((t) => String(t.extraYams))} columns={columns} layout={layout} />
            ) : null}
            <SumRow label={tr.yams.total} texts={totals.map((t) => String(t.total))} columns={columns} layout={layout} isStrong />
          </Column>
        </SidewaysScroll>
      </View>
    </Card>
  );
}

function SidewaysScroll({ table, children }: Readonly<SidewaysScrollProps>): React.JSX.Element {
  if (!table.layout.isScrolled) return <>{children}</>;
  return <SidewaysLeader table={table}>{children}</SidewaysLeader>;
}

/** Tells the names how far it is scrolled. Without a bounce, which would move the rows off the names above them. */
function SidewaysLeader({ table, children }: Readonly<SidewaysScrollProps>): React.JSX.Element {
  const { sidewaysPt } = table;
  const onScroll = useAnimatedScrollHandler((event) => {
    sidewaysPt.set(event.contentOffset.x);
  });
  // The next sheet shown starts from its first column.
  useEffect(() => () => sidewaysPt.set(0), [sidewaysPt]);
  return (
    <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} onScroll={onScroll} bounces={false} overScrollMode="never">
      {children}
    </Animated.ScrollView>
  );
}

function SectionHeading({ layout, text }: Readonly<SectionHeadingProps>): React.JSX.Element {
  const th = useTheme();
  const { paddingLeft } = useLabelSpacing(layout);
  return (
    <View style={{ paddingTop: th.space.md, paddingBottom: th.space.xs, paddingLeft }}>
      <Label heading color={th.colors.textMuted}>
        {text}
      </Label>
    </View>
  );
}

function BoxRow({ box, columns, layout, onPick }: Readonly<BoxRowProps>): React.JSX.Element {
  const tr = useT();
  const face = dieFaceOf(box);
  const name = tr.yams.boxes[box];
  // A narrow label column has no room for a rule: a player's page tells it once the box is opened.
  const showsRule = face === undefined && !layout.isNarrow;
  const label = (
    <>
      {face === undefined ? null : <YamsDie face={face} />}
      <View style={{ flex: 1 }}>
        <Body size="body" weight="semi" accessibilityLabel={name}>
          {narrowLabelsOf(tr, layout)[box] ?? name}
        </Body>
        {showsRule ? (
          <Body size="caption" muted>
            {tr.yams.boxRules[box]}
          </Body>
        ) : null}
      </View>
    </>
  );
  return (
    <YamsSheetRow layout={layout} label={label}>
      {columns.map((c) => (
        <BoxCell key={c.seat.id} box={box} column={c} layout={layout} onPress={() => onPick(c.seat.id, box)} />
      ))}
    </YamsSheetRow>
  );
}

function BoxCell({ box, column, layout, onPress }: Readonly<BoxCellProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const cell = cellValueOf(column.filled, column.entry, box);
  const isLocked = cell.written !== undefined;
  return (
    <Pressable
      onPress={onPress}
      disabled={isLocked}
      accessibilityRole="button"
      accessibilityLabel={tr.yams.cellLabel(column.name, tr.yams.boxes[box], cellState(tr, cell))}
      accessibilityState={{ selected: cell.isPicked }}
      style={[
        layout.cell,
        // As tall as its row, which a name on two lines or a rule makes taller: the gap to the next row stays the same.
        { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderRadius: th.radius.control },
        // A written box reads as settled; the others are framed to be tapped, as on a player's page.
        isLocked ? undefined : tintedFrame(th, cell.isPicked),
      ]}
    >
      <Score size="lead" bold={cell.isPicked} color={cell.value === 0 ? th.colors.textMuted : th.colors.text}>
        {cellText(cell)}
      </Score>
    </Pressable>
  );
}

function SumRow({ label, shown, texts, spoken, columns, layout, isStrong = false }: Readonly<SumRowProps>): React.JSX.Element {
  const tr = useT();
  const heading = (
    <Body size="body" weight={isStrong ? 'bold' : 'medium'} accessibilityLabel={label}>
      {shown ?? label}
    </Body>
  );
  return (
    <YamsSheetRow layout={layout} label={heading} isStrong={isStrong}>
      {columns.map((c, i) => (
        <View key={c.seat.id} style={[layout.cell, { alignItems: 'center' }]}>
          <Score
            size={isStrong ? 'title' : 'callout'}
            bold={isStrong}
            accessibilityLabel={tr.yams.cellLabel(c.name, label, spoken?.[i] ?? texts[i] ?? '')}
          >
            {texts[i]}
          </Score>
        </View>
      ))}
    </YamsSheetRow>
  );
}
