import React from 'react';
import { GoalStepper } from '@/components/GoalStepper';
import { targetBounds } from '@/domain/game/counting';
import { PER_POINT_STEPS } from '@/domain/rulesets/match/perPoint';
import { useT } from '@/i18n';
import { ChoiceRow } from '@/ui/forms/ChoiceRow';
import { Segmented } from '@/ui/forms/Segmented';
import { SettingRow } from '@/ui/forms/SettingRow';
import type { RulesEdit } from '@/utils/rulesEdit';

/** The point race being set and what its controls change. */
export type PointRaceEdit = Pick<RulesEdit, 'rules' | 'setPressWorth' | 'stepTarget' | 'addTarget'>;

/** The rules of the point race being set. */
export interface PerPointRulesProps {
  readonly edit: PointRaceEdit;
  /** The points a press is worth can still change: not once a round is played. */
  readonly choosesPressWorth?: boolean;
}

/** What a press is worth in a point race, then its target between its bounds, always: no round limit, no end to choose. */
export function PerPointRules({ edit, choosesPressWorth = true }: Readonly<PerPointRulesProps>): React.JSX.Element {
  const tr = useT();
  const step = edit.rules.scoreStep;
  const bounds = targetBounds(step);

  return (
    <>
      {choosesPressWorth ? (
        <ChoiceRow title={tr.rules.pressWorth}>
          <Segmented
            label={tr.rules.pressWorth}
            options={PER_POINT_STEPS.map((points) => ({ value: String(points), label: tr.rules.pressPoints(points) }))}
            value={String(step)}
            onChange={(points) => edit.setPressWorth(Number(points))}
          />
        </ChoiceRow>
      ) : null}
      <SettingRow title={tr.newGame.pointsTarget} sub={tr.rules.perPointTargetHint(bounds.min, bounds.max)} last>
        <GoalStepper
          value={edit.rules.targetScore}
          labels={{ down: tr.newGame.targetDown, up: tr.newGame.targetUp, none: tr.newGame.noTarget }}
          bounds={bounds}
          onStep={edit.stepTarget}
          onAdd={edit.addTarget}
        />
      </SettingRow>
    </>
  );
}
