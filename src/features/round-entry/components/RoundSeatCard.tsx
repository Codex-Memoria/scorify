import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { DealerBadge } from '@/components/DealerBadge';
import type { ScoreFieldTone } from '@/domain/game/scoreField';
import type { RoundSeatActions } from '@/features/round-entry/hooks/useRoundSheetScreen';
import type { RoundSeat } from '@/features/round-entry/utils/roundSheetDisplay';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { playerColor } from '@/theme/themes';
import { Body } from '@/ui/typography/Body';
import { IconButton } from '@/ui/buttons/IconButton';
import type { ChainedField } from '@/ui/forms/useFieldChain';
import { Score } from '@/ui/typography/Score';
import { scoreHint } from '@/features/round-entry/utils/scoreGuidance';
import type { ScoreInputFrame } from './ScoreInput';
import { ScoreInput } from './ScoreInput';
import { ScoreStepper } from './ScoreStepper';
import { SeatCard } from './SeatCard';

/** A seat of the free round sheet, its place in the order, and how its score steps. */
export interface RoundSeatCardProps {
  readonly seat: RoundSeat;
  readonly position: number;
  readonly count: number;
  readonly step: number;
  readonly quickButtons: boolean;
  readonly allowNegative: boolean;
  readonly reordering: boolean;
  readonly actions: RoundSeatActions;
  /** How the seat's field is reached from the previous one, and leads on to the next; none for a field typed alone. */
  readonly field?: ChainedField | undefined;
}

interface SeatBadgesProps {
  readonly seat: RoundSeat;
}

type SeatEntryProps = Omit<RoundSeatCardProps, 'position' | 'count' | 'reordering'>;

interface SeatTrailingProps {
  readonly seat: RoundSeat;
  readonly ink: string;
  readonly position: number;
  readonly count: number;
  readonly reordering: boolean;
  readonly move: RoundSeatActions['move'];
}

/** The field's width; its least width once `isFlexibleScore` lets it take the room between the buttons. */
const FIELD_WIDTH_PT = 84;

/** A seat's card on the free round sheet: its score typed or stepped, or its move buttons while reordering. */
export function RoundSeatCard({
  seat,
  position,
  count,
  step,
  quickButtons,
  allowNegative,
  reordering,
  actions,
  field,
}: Readonly<RoundSeatCardProps>): React.JSX.Element {
  const { participant } = seat;
  return (
    <SeatCard
      name={seat.name}
      seat={participant}
      badges={<SeatBadges seat={seat} />}
      renderTrailing={(ink) => <SeatTrailing seat={seat} ink={ink} position={position} count={count} reordering={reordering} move={actions.move} />}
    >
      {reordering ? null : (
        <SeatEntry seat={seat} step={step} quickButtons={quickButtons} allowNegative={allowNegative} actions={actions} field={field} />
      )}
    </SeatCard>
  );
}

function SeatBadges({ seat }: Readonly<SeatBadgesProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <>
      {seat.isLeader ? (
        <Body size="small" weight="bold" color={playerColor(th, seat.participant.color).fg}>
          {tr.round.leader}
        </Body>
      ) : null}
      {seat.isDealer ? <DealerBadge /> : null}
    </>
  );
}

function SeatTrailing({ seat, ink, position, count, reordering, move }: Readonly<SeatTrailingProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  if (reordering) {
    return (
      <>
        <IconButton label={tr.common.moveUp(seat.name)} onPress={() => move(position, -1)} disabled={position === 0}>
          <ChevronUp size={th.size.iconLg} color={ink} strokeWidth={th.stroke.regular} />
        </IconButton>
        <IconButton label={tr.common.moveDown(seat.name)} onPress={() => move(position, 1)} disabled={position === count - 1}>
          <ChevronDown size={th.size.iconLg} color={ink} strokeWidth={th.stroke.regular} />
        </IconButton>
      </>
    );
  }
  // The total going into the round shows before a score is typed, so the table sees where each one stands.
  return (
    <Score
      size="body"
      bold={seat.reachesTarget}
      color={ink}
      accessibilityLabel={tr.round.totalA11y(tr.format.score(seat.before), tr.format.score(seat.after))}
    >
      {`${tr.format.score(seat.before)} → ${tr.format.score(seat.after)}`}
    </Score>
  );
}

function SeatEntry({ seat, step, quickButtons, allowNegative, actions, field }: Readonly<SeatEntryProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const id = seat.participant.id;
  return (
    <>
      <ScoreStepper name={seat.name} step={step} quickButtons={quickButtons} onAdd={(delta) => actions.bump(id, delta)}>
        <ScoreInput
          chained={field}
          value={seat.text}
          onChangeText={(text) => actions.type(id, text)}
          onTakeBack={(text) => actions.takeBack(id, text)}
          onFocus={() => actions.focus(id)}
          onBlur={() => actions.blur(id)}
          takes={allowNegative ? 'signed' : 'counts'}
          label={tr.round.scoreA11y(seat.name)}
          hint={scoreHint(tr, { allowNegative, step })}
          widthPt={FIELD_WIDTH_PT}
          flexible={seat.isFlexible}
          size="titleLarge"
          bold
          italic={seat.isDeduced}
          frame={frameOf(th, seat)}
        />
      </ScoreStepper>
      {seat.problem ? (
        <Body size="small" weight="bold" color={th.colors.danger}>
          {seat.problem}
        </Body>
      ) : null}
    </>
  );
}

/** The field's outline, fill and ink by tone; a zero reads muted, a deduced score in the accent. */
function frameOf(th: Theme, seat: Readonly<RoundSeat>): ScoreInputFrame {
  const byTone: Record<ScoreFieldTone, Omit<ScoreInputFrame, 'thick'>> = {
    invalid: { border: th.colors.danger, bg: th.colors.primarySoft, ink: th.colors.text },
    negative: { border: th.colors.loss.border, bg: th.colors.loss.bg, ink: th.colors.loss.fg },
    marked: { border: th.colors.primary, bg: th.colors.primarySoft, ink: seat.isZero ? th.colors.textMuted : th.colors.text },
    plain: { border: th.colors.inputBorder, bg: th.colors.surface, ink: th.colors.textMuted },
  };
  const frame = byTone[seat.tone];
  return { ...frame, ink: seat.isDeduced ? th.colors.accent : frame.ink, thick: seat.tone !== 'plain' };
}
