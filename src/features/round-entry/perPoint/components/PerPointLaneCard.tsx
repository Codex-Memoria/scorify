import React from 'react';
import { View } from 'react-native';
import { BigScore } from '@/features/round-entry/components/BigScore';
import { GoalSegments } from '@/features/round-entry/components/GoalSegments';
import { ScoreButton } from '@/features/round-entry/components/ScoreButton';
import { SettleButton } from '@/features/round-entry/perPoint/components/SettleButton';
import type { PerPointLane } from '@/features/round-entry/perPoint/hooks/usePerPointGameScreen';
import { useT } from '@/i18n';
import { SeatAvatars } from '@/components/SeatAvatars';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Title } from '@/ui/typography/Title';

/** A seat's lane, what a press is worth and the target it runs to, and what each button does. */
export interface PerPointLaneCardProps {
  readonly lane: PerPointLane;
  readonly target: number;
  readonly step: number;
  readonly onAdd: () => void;
  readonly onRemove: () => void;
  readonly onCheck: () => void;
  readonly onCancel: () => void;
}

/** A seat's lane at the point counter: its name and score, its buttons, and one segment for each press the target is away. */
export function PerPointLaneCard({ target, ...controls }: Readonly<PerPointLaneCardProps>): React.JSX.Element {
  const { lane, step } = controls;
  const presses = (points: number): number => Math.floor(Math.min(points, target) / step);

  return (
    <Card>
      <Column gap="sm" padding="md">
        <LaneHeading lane={lane} />
        <LaneControls {...controls} />
        <GoalSegments
          count={Math.ceil(target / step)}
          filled={presses(lane.points)}
          waiting={presses(lane.points) - presses(lane.savedPoints)}
          color={lane.participant.color}
        />
      </Column>
    </Card>
  );
}

/** The name, and the score at the end of its line; at the largest text the score takes the line under. */
function LaneHeading({ lane }: Readonly<Pick<PerPointLaneCardProps, 'lane'>>): React.JSX.Element {
  const th = useTheme();
  const name = (
    <Row align="center" gap="sm" style={{ flexShrink: 1 }}>
      <SeatAvatars seat={lane.participant} size={th.size.avatarSm} />
      <Title size="titleMedium" accessibilityRole="header" style={{ flexShrink: 1 }}>
        {lane.name}
      </Title>
    </Row>
  );
  if (useTextScale() === 'largest') {
    return (
      <Column gap="xs">
        {name}
        <View style={{ alignSelf: 'flex-end' }}>
          <LaneScore lane={lane} />
        </View>
      </Column>
    );
  }

  return (
    <Row align="center" justify="space-between" gap="sm">
      {name}
      <LaneScore lane={lane} />
    </Row>
  );
}

/** The seat's score, in the accent while points wait for its check; the lit check and cross say it without the colour. */
function LaneScore({ lane }: Readonly<Pick<PerPointLaneCardProps, 'lane'>>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();

  return <BigScore side={lane.name} value={lane.points} {...(lane.isWaiting ? { ink: th.colors.accent, note: tr.perPoint.waiting } : {})} />;
}

/** The two ends of the row settle the points waiting: cancelling sits away from the presses made in a hurry. */
function LaneControls({ lane, step, onAdd, onRemove, onCheck, onCancel }: Readonly<Omit<PerPointLaneCardProps, 'target'>>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { color } = lane.participant;
  return (
    <Row align="center" gap="sm">
      <View style={{ flex: 3, marginRight: th.space.xs }}>
        <SettleButton kind="cancel" label={tr.perPoint.cancelA11y(lane.name)} enabled={lane.isWaiting} onPress={onCancel} />
      </View>
      <View style={{ flex: 4 }}>
        <ScoreButton
          label={`−${step}`}
          a11yLabel={tr.perPoint.removeA11y(step, lane.name)}
          color={color}
          tone="outline"
          height="lane"
          disabled={!lane.canRemove}
          onPress={onRemove}
        />
      </View>
      <View style={{ flex: 4 }}>
        <ScoreButton
          label={`+${step}`}
          a11yLabel={tr.perPoint.addA11y(step, lane.name)}
          color={color}
          height="lane"
          disabled={false}
          onPress={onAdd}
        />
      </View>
      <View style={{ flex: 3, marginLeft: th.space.xs }}>
        <SettleButton kind="check" label={tr.perPoint.validateA11y(lane.name)} enabled={lane.isWaiting} onPress={onCheck} />
      </View>
    </Row>
  );
}
