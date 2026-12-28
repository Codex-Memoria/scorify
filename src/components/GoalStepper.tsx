import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { StepButton } from '@/ui/buttons/StepButton';
import { StepValue } from '@/ui/buttons/StepValue';
import { NumberField } from '@/ui/forms/NumberField';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';

/** A goal, how it is stepped, typed and switched on, and what screen readers say of it. */
export interface GoalStepperProps {
  /** The round limit or target, undefined while the game has none. */
  readonly value: number | undefined;
  readonly labels: GoalLabels;
  /** Makes the number a box to type in, as the rules card of a saved game does for its target. */
  readonly typed?: TypedGoal;
  readonly onStep: (direction: -1 | 1) => void;
  /** Switches the goal on from nothing, at its usual value. */
  readonly onAdd: () => void;
  /** The goal's lowest and highest value, where it has some: the step that would pass one is off. */
  readonly bounds?: GoalBounds;
}

interface GoalBounds {
  readonly min: number;
  readonly max: number;
}

interface TypedGoal {
  /** What screen readers call the box. */
  readonly label: string;
  readonly onChange: (value: number) => void;
}

interface GoalValueProps {
  readonly value: number | undefined;
  readonly none: string;
  readonly typed: TypedGoal | undefined;
}

/** What screen readers say for each part of a goal stepper. */
export interface GoalLabels {
  readonly down: string;
  readonly up: string;
  /** Read for the dash shown while there is no goal. */
  readonly none: string;
}

/** Room for a five-digit target in the `lead` mono face. */
const GOAL_WIDTH_PT = 64;

/** − value +, or − – + while there is no goal: the dash is read as its absence and + switches the goal on. */
export function GoalStepper({ value, labels, typed, bounds, onStep, onAdd }: Readonly<GoalStepperProps>): React.JSX.Element {
  return (
    <Row align="center" gap="sm">
      <StepButton
        size="sm"
        symbol="−"
        label={labels.down}
        onPress={() => onStep(-1)}
        disabled={value === undefined || (bounds !== undefined && value <= bounds.min)}
      />
      <GoalValue value={value} none={labels.none} typed={typed} />
      <StepButton
        size="sm"
        symbol="+"
        label={labels.up}
        onPress={value === undefined ? onAdd : () => onStep(1)}
        disabled={value !== undefined && bounds !== undefined && value >= bounds.max}
      />
    </Row>
  );
}

/** The goal between the buttons: a dash without one, a box to type in when `typed` is given, else the number. */
function GoalValue({ value, none, typed }: Readonly<GoalValueProps>): React.JSX.Element {
  const th = useTheme();
  if (value === undefined) {
    return (
      <Body size="callout" muted accessibilityLabel={none} style={{ width: GOAL_WIDTH_PT, textAlign: 'center' }}>
        –
      </Body>
    );
  }
  if (typed) return <NumberField value={value} onChange={typed.onChange} label={typed.label} strong />;
  return <StepValue value={value} size="lead" bold color={th.colors.text} minWidthPt={GOAL_WIDTH_PT} />;
}
