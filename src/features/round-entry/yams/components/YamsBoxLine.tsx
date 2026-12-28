import React, { useRef } from 'react';
import { View } from 'react-native';
import type { YamsBox } from '@/domain/game/types';
import { YAMS_BOXES } from '@/domain/rulesets/yams/yams';
import { YamsBoxTile } from '@/features/round-entry/yams/components/YamsBoxTile';
import { YamsValues } from '@/features/round-entry/yams/components/YamsValues';
import type { CellValue } from '@/features/round-entry/yams/utils/sheetCells';
import { cellState, cellText, cellValueOf } from '@/features/round-entry/yams/utils/sheetCells';
import type { YamsPlayer } from '@/features/round-entry/yams/utils/yamsPlayer';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { tintedFrame } from '@/ui/forms/optionFrame';
import { moveScreenReaderFocusTo } from '@/ui/feedback/screenReaderFocus';
import { rowDivider } from '@/ui/layout/rowDivider';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** What the controls of a player's boxes do. */
export interface YamsBoxActions {
  readonly onToggleBox: (box: YamsBox) => void;
  readonly onPoints: (points: number) => void;
  readonly onToggleCross: () => void;
}

/** One box of a player's sheet, open or not. */
export interface YamsBoxLineProps extends YamsBoxActions {
  readonly box: YamsBox;
  readonly player: YamsPlayer;
  readonly isOpen: boolean;
}

interface BoxNameProps {
  readonly box: YamsBox;
  readonly showsRule: boolean;
}

interface BoxValueProps {
  readonly cell: CellValue;
  readonly isOpen: boolean;
}

/** The width of a value, the one of a box on the sheets by lines. */
const VALUE_WIDTH_PT = 96;

/** A box's line: its name and rule (once opened only, at the largest text), what it holds, and its values under it once opened. */
export function YamsBoxLine({ box, player, isOpen, onToggleBox, onPoints, onToggleCross }: Readonly<YamsBoxLineProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const cell = cellValueOf(player.filled, player.entry, box);
  const isWritten = cell.written !== undefined;
  const isLargest = useTextScale() === 'largest';
  const line = useRef<React.ComponentRef<typeof View>>(null);
  // Writing the box takes its values away, the one a screen reader is on among them: it is sent back to the line.
  const writeThenFocus = (write: () => void): void => {
    write();
    requestAnimationFrame(() => moveScreenReaderFocusTo(line.current));
  };
  return (
    <View style={rowDivider(th, box === YAMS_BOXES.at(-1))}>
      <Pressable
        ref={line}
        onPress={() => onToggleBox(box)}
        disabled={isWritten}
        accessibilityRole="button"
        accessibilityLabel={tr.yams.cellLabel(player.name, tr.yams.boxes[box], cellState(tr, cell))}
        accessibilityHint={tr.yams.boxRules[box]}
        accessibilityState={{ selected: cell.isPicked, expanded: isOpen }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: isLargest ? th.space.sm : th.space.md,
          minHeight: th.size.touch,
          paddingVertical: th.space.sm,
        }}
      >
        <YamsBoxTile box={box} />
        <BoxName box={box} showsRule={!isLargest || isOpen} />
        <BoxValue cell={cell} isOpen={isOpen} />
      </Pressable>
      {isOpen ? (
        <YamsValues
          box={box}
          entry={player.entry}
          onPoints={(points) => writeThenFocus(() => onPoints(points))}
          onToggleCross={() => writeThenFocus(onToggleCross)}
        />
      ) : null}
    </View>
  );
}

/** The box's name over its rule. */
function BoxName({ box, showsRule }: Readonly<BoxNameProps>): React.JSX.Element {
  const tr = useT();
  return (
    <View style={{ flex: 1 }}>
      <Body size="body">{tr.yams.boxes[box]}</Body>
      {showsRule ? (
        <Body size="caption" muted>
          {tr.yams.boxRules[box]}
        </Body>
      ) : null}
    </View>
  );
}

/** A written box reads as settled; a free one is framed to be tapped, and marked once open or picked. */
function BoxValue({ cell, isOpen }: Readonly<BoxValueProps>): React.JSX.Element {
  const th = useTheme();
  const isWritten = cell.written !== undefined;
  return (
    <View
      style={[
        { width: VALUE_WIDTH_PT, minHeight: th.size.touch, alignItems: 'center', justifyContent: 'center', borderRadius: th.radius.control },
        isWritten ? { backgroundColor: th.colors.surfaceAlt } : tintedFrame(th, isOpen || cell.isPicked),
      ]}
    >
      <Score size="headline" color={isWritten ? th.colors.textMuted : th.colors.text}>
        {cellText(cell)}
      </Score>
    </View>
  );
}
