import React from 'react';
import { NoRuleValue } from '@/components/NoRuleValue';
import { RuleSeparator } from '@/components/RuleSeparator';
import { useT } from '@/i18n';
import { StepButton } from '@/ui/buttons/StepButton';
import { StepValue } from '@/ui/buttons/StepValue';
import { TextLink } from '@/ui/buttons/TextLink';
import { SettingRow } from '@/ui/forms/SettingRow';
import { Row } from '@/ui/layout/Row';
import type { RoundWording } from '@/utils/roundWording';
import { roundWordingOf } from '@/utils/roundWording';
import type { RulesEdit } from '@/utils/rulesEdit';

/** The rules being set, whose round limit the row changes. */
export interface RoundLimitRowProps {
  readonly edit: RulesEdit;
  /** The row ends the card, so it has no divider under it. */
  readonly last: boolean;
}

interface RoundLimitStepperProps {
  readonly words: RoundWording;
  readonly value: number;
  readonly onStep: (direction: -1 | 1) => void;
}

/** Room for a three-digit round count in the `lead` mono face. */
const ROUND_LIMIT_WIDTH_PT = 40;

/** The round limit to step, or a dash with a way to set one. */
export function RoundLimitRow({ edit, last }: Readonly<RoundLimitRowProps>): React.JSX.Element {
  const tr = useT();
  const words = roundWordingOf(tr, edit.rules);
  const limit = edit.rules.maxRounds;
  return (
    <SettingRow title={words.limit} last={last}>
      {limit === undefined ? (
        <Row align="center" gap="xs">
          <NoRuleValue label={tr.newGame.none} size="small" />
          <RuleSeparator />
          <TextLink label={tr.newGame.modify} onPress={edit.addRoundLimit} size="small" weight="semi" />
        </Row>
      ) : (
        <RoundLimitStepper words={words} value={limit} onStep={edit.stepRoundLimit} />
      )}
    </SettingRow>
  );
}

function RoundLimitStepper({ words, value, onStep }: Readonly<RoundLimitStepperProps>): React.JSX.Element {
  return (
    <Row align="center" gap="sm">
      <StepButton size="sm" symbol="−" label={words.oneLess} onPress={() => onStep(-1)} />
      <StepValue size="lead" bold minWidthPt={ROUND_LIMIT_WIDTH_PT}>
        {value}
      </StepValue>
      <StepButton size="sm" symbol="+" label={words.oneMore} onPress={() => onStep(1)} />
    </Row>
  );
}
