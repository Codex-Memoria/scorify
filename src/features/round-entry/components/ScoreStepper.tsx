import React from 'react';
import { stepperQuickSteps } from '@/domain/game/scoreStepper';
import { useT } from '@/i18n';
import { StepButton } from '@/ui/buttons/StepButton';
import { Row } from '@/ui/layout/Row';
import { QuickBar } from './QuickBar';

/** Whose score steps (a player, a team or a side), by how much, whether the quick bar shows, and the field it frames as `children`. */
export interface ScoreStepperProps {
  readonly name: string;
  readonly step: number;
  readonly quickButtons: boolean;
  readonly onAdd: (delta: number) => void;
  readonly children: React.ReactNode;
}

/** A score field between its − and + buttons, each writing the step, over the quick bar of five and ten steps when the game has quick buttons. */
export function ScoreStepper({ name, step, quickButtons, onAdd, children }: Readonly<ScoreStepperProps>): React.JSX.Element {
  const tr = useT();
  const amount = tr.format.score(step);
  return (
    <>
      <Row align="center" justify="center" gap="md">
        <StepButton symbol="−" amount={amount} label={tr.round.minus(amount, name)} onPress={() => onAdd(-step)} />
        {children}
        <StepButton symbol="+" amount={amount} label={tr.round.plus(amount, name)} onPress={() => onAdd(step)} />
      </Row>
      {quickButtons ? <QuickBar steps={stepperQuickSteps(step)} name={name} onAdd={onAdd} /> : null}
    </>
  );
}
