import React from 'react';
import type { FinalSeat } from '@/features/round-entry/hooks/useFinalScoreSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { scoreHint } from '@/features/round-entry/utils/scoreGuidance';
import { numberKeyboard } from '@/ui/forms/numberKeyboard';
import type { ScoreInputFrame } from './ScoreInput';
import { ScoreInput } from './ScoreInput';
import { ScoreStepper } from './ScoreStepper';
import { SeatCard } from './SeatCard';
import { RankPill } from './RankPill';

/** A seat's total on the end-of-game sheet, how it steps, and what typing or stepping does. */
export interface FinalSeatCardProps {
  readonly seat: FinalSeat;
  readonly step: number;
  readonly quickButtons: boolean;
  readonly allowNegative: boolean;
  readonly onType: (text: string) => void;
  readonly onAdd: (delta: number) => void;
}

/** The field's width at its `headline` size; its least width once `isFlexibleScore` lets it take the room between the buttons. */
const FIELD_WIDTH_PT = 96;

/** A seat's card on the end-of-game sheet: its total typed or stepped, and its place once typed. */
export function FinalSeatCard({ seat, step, quickButtons, allowNegative, onType, onAdd }: Readonly<FinalSeatCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <SeatCard name={seat.name} seat={seat.participant} renderTrailing={() => <RankPill label={seat.rankLabel} isFirst={seat.isFirst} />}>
      <ScoreStepper name={seat.name} step={step} quickButtons={quickButtons} onAdd={onAdd}>
        <ScoreInput
          value={seat.text}
          onChangeText={onType}
          placeholder="0"
          keyboardType={numberKeyboard(allowNegative)}
          label={tr.finalScore.totalA11y(seat.name)}
          hint={scoreHint(tr, { allowNegative, step })}
          widthPt={FIELD_WIDTH_PT}
          flexible={seat.isFlexible}
          size="headline"
          frame={frameOf(th, seat)}
        />
      </ScoreStepper>
    </SeatCard>
  );
}

/** A negative total reads as a loss, a typed one as chosen; an empty one takes the field's plain frame. */
function frameOf(th: Theme, seat: Readonly<FinalSeat>): ScoreInputFrame | undefined {
  if (seat.total < 0) return { border: th.colors.loss.border, bg: th.colors.loss.bg, ink: th.colors.loss.fg, thick: true };
  if (seat.hasTotal) return { border: th.colors.primary, bg: th.colors.primarySoft, ink: th.colors.text, thick: true };
  return undefined;
}
