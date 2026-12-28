import React from 'react';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import type { HeartsSeat } from '@/features/round-entry/hearts/hooks/useHeartsSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { StepButton } from '@/ui/buttons/StepButton';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** A player's hearts and queen, and what the buttons do. */
export interface HeartsSeatCardProps {
  readonly seat: HeartsSeat;
  /** Gives the player `delta` more hearts, or takes them back when negative. */
  readonly onStep: (delta: number) => void;
  readonly onQueen: () => void;
}

interface QueenButtonProps {
  readonly name: string;
  readonly hasQueen: boolean;
  readonly onPress: () => void;
}

/** Keeps the steppers still from « 0 ♥ » to « 13 ♥ ». */
const COUNT_MIN_WIDTH_PT = 70;

/** A player's card on the Dame de pique sheet: their hearts stepped, the queen taken, and their penalty. */
export function HeartsSeatCard({ seat, onStep, onQueen }: Readonly<HeartsSeatCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <SeatCard
      name={seat.name}
      seat={seat.participant}
      renderTrailing={(ink) => (
        <Score size="titleLarge" color={ink}>
          {seat.score === undefined ? '—' : String(seat.score)}
        </Score>
      )}
    >
      <Row align="center" justify="center" gap="md">
        <StepButton symbol="−" label={tr.hearts.lessLabel(seat.name)} onPress={() => onStep(-1)} disabled={seat.count === 0} />
        <Score size="heading" color={th.colors.accent} style={{ minWidth: COUNT_MIN_WIDTH_PT, textAlign: 'center' }}>
          {`${seat.count} ♥`}
        </Score>
        <StepButton symbol="+" label={tr.hearts.moreLabel(seat.name)} onPress={() => onStep(1)} disabled={!seat.canAdd} />
      </Row>
      <QueenButton name={seat.name} hasQueen={seat.hasQueen} onPress={onQueen} />
    </SeatCard>
  );
}

/** « Dame de pique ? » on each player, dashed on those who have not taken the queen: the one question every deal must answer. */
function QueenButton({ name, hasQueen, onPress }: Readonly<QueenButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const label = hasQueen ? tr.hearts.queenTaken : tr.hearts.queenAsk;
  const look = optionFrame(th, hasQueen);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={`${name}, ${label}`}
      accessibilityState={{ checked: hasQueen }}
      style={{
        minHeight: th.size.touch,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: th.space.sm,
        borderRadius: th.radius.control,
        ...look.frame,
        ...(hasQueen ? null : { borderStyle: 'dashed', borderColor: th.colors.textMuted }),
      }}
    >
      <Body size="title" color={look.ink}>
        ♠
      </Body>
      <Body size="body" weight="bold" color={look.ink}>
        {label}
      </Body>
    </Pressable>
  );
}
