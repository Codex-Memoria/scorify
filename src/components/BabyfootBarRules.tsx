import React from 'react';
import type { DemiRule } from '@/domain/rulesets/match/babyfoot';
import { babyfootRulesOf } from '@/domain/rulesets/match/babyfoot';
import { Choice, useStackedChoices } from '@/components/Choice';
import type { RulesEdit } from '@/utils/rulesEdit';
import { useT } from '@/i18n';
import { Segmented } from '@/ui/forms/Segmented';
import { ToggleRow } from '@/ui/forms/ToggleRow';

/** The baby-foot game's rules being set and what each control changes (rulesEditOf). */
export interface BabyfootBarRulesProps {
  readonly edit: RulesEdit;
}

/**
 * The bar rules of a baby-foot game: what a demi is worth, whether two in a row hand the
 * points in play to the other side, and whether a gamelle costs a point. The federation's rules by default.
 */
export function BabyfootBarRules({ edit }: Readonly<BabyfootBarRulesProps>): React.JSX.Element {
  const tr = useT();
  const stacked = useStackedChoices();
  const { demi, repeatedDemiToOpponent, gamelle } = babyfootRulesOf(edit.rules.babyfoot);
  return (
    <>
      <Choice title={tr.barRules.demiTitle} hint={tr.barRules.demiHints[demi]}>
        <Segmented<DemiRule>
          label={tr.barRules.demiTitle}
          options={[
            { value: 'goal', label: tr.barRules.demiChoices.goal },
            { value: 'pending', label: tr.barRules.demiChoices.pending },
            { value: 'penalized', label: tr.barRules.demiChoices.penalized },
          ]}
          value={demi}
          onChange={(next) => edit.setBabyfoot({ demi: next })}
          stacked={stacked}
        />
      </Choice>
      {demi === 'pending' ? (
        <ToggleRow
          title={tr.barRules.repeatedDemi}
          sub={tr.barRules.repeatedDemiHint}
          value={repeatedDemiToOpponent}
          onChange={(next) => edit.setBabyfoot({ repeatedDemi: next })}
        />
      ) : null}
      <ToggleRow
        title={tr.barRules.gamelle}
        sub={tr.barRules.gamelleHint}
        value={gamelle}
        onChange={(next) => edit.setBabyfoot({ gamelle: next })}
        last
      />
    </>
  );
}
