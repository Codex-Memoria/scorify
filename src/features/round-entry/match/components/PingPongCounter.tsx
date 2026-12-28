import React from 'react';
import { View } from 'react-native';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import { SET_POINTS } from '@/domain/rulesets/match/match';
import { BigScore } from '@/features/round-entry/components/BigScore';
import { GoalSegments } from '@/features/round-entry/components/GoalSegments';
import { ScoreButton } from '@/features/round-entry/components/ScoreButton';
import type { PingPongSide } from '@/features/round-entry/match/utils/pingPongView';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';

/** A side of the ping-pong table, the sets a match needs, and what scoring a point does. */
export interface PingPongCounterProps {
  readonly side: PingPongSide;
  readonly setsToWin: number;
  readonly isOver: boolean;
  readonly onPoint: () => void;
}

interface ServingBadgeProps {
  readonly color: number;
}

interface BandTrailingProps {
  readonly side: PingPongSide;
  readonly setsToWin: number;
  /** The colour SeatCard draws its band's content in. */
  readonly ink: string;
}

interface SetDotsProps {
  readonly side: PingPongSide;
  readonly setsToWin: number;
  readonly ink: string;
}

/** Up to four dots fit beside the side's name in the band. */
const DOT_SIZE_PT = 12;

/** A side's lane: its sets won and its points in the band, the set's points as segments, and the button that scores one. */
export function PingPongCounter({ side, setsToWin, isOver, onPoint }: Readonly<PingPongCounterProps>): React.JSX.Element {
  const tr = useT();
  return (
    <SeatCard
      name={side.name}
      seat={side.participant}
      badges={side.isServing ? <ServingBadge color={side.participant.color} /> : null}
      renderTrailing={(ink) => <BandTrailing side={side} setsToWin={setsToWin} ink={ink} />}
    >
      <GoalSegments count={SET_POINTS} filled={side.points} color={side.participant.color} />
      <ScoreButton
        label={tr.match.point}
        a11yLabel={tr.match.pointA11y(side.name)}
        color={side.participant.color}
        height="goal"
        disabled={isOver}
        onPress={onPoint}
      />
    </SeatCard>
  );
}

function BandTrailing({ side, setsToWin, ink }: Readonly<BandTrailingProps>): React.JSX.Element {
  return (
    <Row align="center" gap="md">
      <SetDots side={side} setsToWin={setsToWin} ink={ink} />
      <BigScore side={side.name} value={side.points} ink={ink} />
    </Row>
  );
}

/** The serving mark in the band's own colours, swapped so it stands out from the band. */
function ServingBadge({ color }: Readonly<ServingBadgeProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const band = playerColor(th, color);
  return (
    <View style={{ paddingVertical: th.space.xxs, paddingHorizontal: th.space.md, borderRadius: th.radius.pill, backgroundColor: band.fg }}>
      <Body size="footnote" weight="bold" style={{ color: band.bg }}>
        {tr.match.serving}
      </Body>
    </View>
  );
}

function SetDots({ side, setsToWin, ink }: Readonly<SetDotsProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row gap="xs" accessible accessibilityLabel={tr.match.sideA11y(side.name, side.setsWon, side.points)}>
      {Array.from({ length: setsToWin }, (_, i) => (
        <View
          key={i}
          style={{
            width: DOT_SIZE_PT,
            height: DOT_SIZE_PT,
            borderRadius: DOT_SIZE_PT / 2,
            borderWidth: th.border.thick,
            borderColor: ink,
            backgroundColor: i < side.setsWon ? ink : 'transparent',
          }}
        />
      ))}
    </Row>
  );
}
