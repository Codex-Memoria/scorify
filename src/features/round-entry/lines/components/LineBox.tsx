import React from 'react';
import { canBeNegative } from '@/domain/game/sheetLines';
import type { ScoreInputFrame } from '@/features/round-entry/components/ScoreInput';
import { ScoreInput } from '@/features/round-entry/components/ScoreInput';
import type { LineSheetView } from '@/features/round-entry/lines/hooks/useLineSheetScreen';
import { useZoneMetrics } from '@/features/round-entry/lines/hooks/useZoneMetrics';
import type { LineSheetSeat, SeatBox, SeatLine } from '@/features/round-entry/lines/utils/lineSheetRows';
import { besideWidthPt } from '@/features/round-entry/lines/utils/zoneBoxes';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { numberKeyboard } from '@/ui/forms/numberKeyboard';
import type { ChainedField } from '@/ui/forms/useFieldChain';

/** Whose boxes are typed in, how the return key goes through them, and what typing does. */
export interface SeatEntry {
  readonly seat: LineSheetSeat;
  readonly fields: ReadonlyMap<string, ChainedField>;
  readonly allowNegative: boolean;
  readonly onType: LineSheetView['type'];
}

/** A seat's box on a line. */
export interface LineBoxProps {
  readonly entry: SeatEntry;
  readonly line: SeatLine;
  readonly box: SeatBox;
  /** Takes its share of the row, rather than a width of its own beside the line's name. */
  readonly isWide: boolean;
}

/** The field of a seat's box, white and outlined on its line's colour, blank until typed in, framed as refused when its value is. */
export function LineBox({ entry, line, box, isWide }: Readonly<LineBoxProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { boxHeightPt } = useZoneMetrics();
  const { seat, fields, allowNegative, onType } = entry;
  return (
    <ScoreInput
      {...fields.get(box.id)}
      widthPt={isWide ? 0 : besideWidthPt(box.text)}
      flexible={isWide}
      heightPt={boxHeightPt}
      size="headline"
      value={box.text}
      onChangeText={(text) => onType(seat.participant.id, box.id, text)}
      keyboardType={numberKeyboard(canBeNegative(line.line, { allowNegative }))}
      label={tr.finalScore.boxA11y(box.name, seat.name)}
      frame={box.isRefused ? refusedFrame(th) : undefined}
    />
  );
}

function refusedFrame(th: Theme): ScoreInputFrame {
  return { border: th.colors.loss.border, bg: th.colors.loss.bg, ink: th.colors.loss.fg, thick: true };
}
