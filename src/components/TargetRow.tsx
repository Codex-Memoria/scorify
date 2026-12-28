import React from 'react';
import { NoRuleValue } from '@/components/NoRuleValue';
import { RuleSeparator } from '@/components/RuleSeparator';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { StepButton } from '@/ui/buttons/StepButton';
import { TextLink } from '@/ui/buttons/TextLink';
import { NumberField } from '@/ui/forms/NumberField';
import { SettingRow } from '@/ui/forms/SettingRow';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import type { RulesEdit } from '@/utils/rulesEdit';

/** The rules being set, whose target the row changes. */
export interface TargetRowProps {
  readonly edit: RulesEdit;
  /** The row ends the card, so it has no divider under it. */
  readonly last?: boolean;
}

interface TargetStepperProps {
  readonly value: number;
  readonly onChange: (value: number | undefined) => void;
  readonly onStep: (direction: -1 | 1) => void;
}

/** The target, with the game's own and a way back to it, or a way to add one. */
export function TargetRow({ edit, last = false }: Readonly<TargetRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { savedTarget } = edit;
  const target = edit.rules.targetScore;
  // The saved target and its link sit across the card: beside the stepper they would have a column of about 100 pt.
  const saved =
    savedTarget !== undefined ? (
      <Row wrap align="center" gap="xs">
        <Body size="footnote" muted>
          {tr.newGame.defaultPrefix}
        </Body>
        <Score value={savedTarget} size="footnote" color={th.colors.textMuted} />
        {target === savedTarget ? null : (
          <>
            <RuleSeparator />
            <TextLink label={tr.newGame.reset} onPress={() => edit.setTarget(savedTarget)} size="footnote" weight="semi" />
          </>
        )}
      </Row>
    ) : (
      <NoRuleValue label={tr.newGame.noDefault} size="footnote" />
    );
  return (
    <SettingRow title={tr.newGame.target} footer={saved} last={last}>
      {target !== undefined ? (
        <TargetStepper value={target} onChange={edit.setTarget} onStep={edit.stepTarget} />
      ) : (
        <TextLink label={tr.common.add} onPress={edit.addTarget} size="small" weight="semi" />
      )}
    </SettingRow>
  );
}

function TargetStepper({ value, onChange, onStep }: Readonly<TargetStepperProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Row align="center" gap="sm">
      <StepButton size="sm" symbol="−" label={tr.newGame.targetDown} onPress={() => onStep(-1)} />
      <NumberField value={value} onChange={onChange} label={tr.newGame.targetA11y} strong />
      <StepButton size="sm" symbol="+" label={tr.newGame.targetUp} onPress={() => onStep(1)} />
    </Row>
  );
}
