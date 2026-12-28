import React from 'react';
import { CountingSegmented } from '@/components/CountingSegmented';
import { FloorAtZeroToggle } from '@/components/FloorAtZeroToggle';
import type { GoalLabels } from '@/components/GoalStepper';
import { GoalStepper } from '@/components/GoalStepper';
import { PerPointRules } from '@/components/PerPointRules';
import { TargetEndChoice } from '@/components/TargetEndChoice';
import type { Counting } from '@/domain/game/counting';
import { canFloorTotals } from '@/domain/game/scoring';
import { canChooseTargetEnd, targetEndOf } from '@/domain/game/targetEnd';
import type { WinCondition } from '@/domain/game/types';
import type { RulesEdit } from '@/utils/rulesEdit';
import { useT } from '@/i18n';
import type { Dict } from '@/i18n';
import { ChoiceRow } from '@/ui/forms/ChoiceRow';
import { Segmented } from '@/ui/forms/Segmented';
import { SettingRow } from '@/ui/forms/SettingRow';

/** The quick game's rules being set and what each control changes (rulesEditOf). */
export interface QuickRulesProps {
  readonly edit: RulesEdit;
}

/** The rules each way of counting has left to set. */
const COUNTING_RULES: Readonly<Record<Counting, (props: Readonly<QuickRulesProps>) => React.JSX.Element | null>> = {
  points: PointsRules,
  wins: WinsRules,
  finishOrder: NoRules,
  perPoint: PerPointRules,
};

/** A quick game's rules: counted in points, in wins or in finish order, then what is left to set for it. */
export function QuickRules({ edit }: Readonly<QuickRulesProps>): React.JSX.Element {
  const tr = useT();
  const CountingRules = COUNTING_RULES[edit.counting];
  return (
    <>
      <ChoiceRow title={tr.rules.countingTitle} last={edit.counting === 'finishOrder'}>
        <CountingSegmented value={edit.counting} onChange={edit.setCounting} />
      </ChoiceRow>
      <CountingRules edit={edit} />
    </>
  );
}

function PointsRules({ edit }: Readonly<QuickRulesProps>): React.JSX.Element {
  const tr = useT();
  const choosesTargetEnd = canChooseTargetEnd(edit.rules);
  return (
    <>
      <ChoiceRow title={tr.newGame.whoWins} sub={tr.newGame.whoWinsHint}>
        <Segmented<WinCondition>
          label={tr.newGame.whoWins}
          options={[
            { value: 'highest', label: tr.rules.highestShort },
            { value: 'lowest', label: tr.rules.lowestShort },
          ]}
          value={edit.rules.winCondition}
          onChange={edit.setWinCondition}
        />
      </ChoiceRow>
      {canFloorTotals(edit.rules) ? <FloorAtZeroToggle value={!!edit.rules.floorAtZero} onChange={edit.setFloorAtZero} /> : null}
      <SettingRow title={tr.newGame.roundCount} sub={tr.newGame.roundCountHint}>
        <GoalStepper value={edit.rules.maxRounds} labels={roundLabels(tr)} onStep={edit.stepRoundLimit} onAdd={edit.addRoundLimit} />
      </SettingRow>
      <SettingRow title={tr.newGame.pointsTarget} sub={tr.newGame.pointsTargetHint} last={!choosesTargetEnd}>
        <GoalStepper
          value={edit.rules.targetScore}
          labels={{ down: tr.newGame.targetDown, up: tr.newGame.targetUp, none: tr.newGame.noTarget }}
          typed={{ label: tr.newGame.targetA11y, onChange: edit.setTarget }}
          onStep={edit.stepTarget}
          onAdd={edit.addTarget}
        />
      </SettingRow>
      {choosesTargetEnd ? <TargetEndChoice value={targetEndOf(edit.rules)} onChange={edit.setTargetEnd} last /> : null}
    </>
  );
}

function WinsRules({ edit }: Readonly<QuickRulesProps>): React.JSX.Element {
  const tr = useT();
  const target = edit.rules.targetScore;
  return (
    <>
      <SettingRow title={tr.rules.roundsToPlay} sub={tr.rules.roundsToPlayHint}>
        <GoalStepper value={edit.rules.maxRounds} labels={roundLabels(tr)} onStep={edit.stepRoundLimit} onAdd={edit.addRoundLimit} />
      </SettingRow>
      <SettingRow title={tr.rules.winsTarget} sub={target === undefined ? undefined : tr.rules.winsTargetHint(target)} last>
        <GoalStepper
          value={target}
          labels={{ down: tr.newGame.oneWinLess, up: tr.newGame.oneWinMore, none: tr.newGame.noTarget }}
          onStep={edit.stepTarget}
          onAdd={edit.addTarget}
        />
      </SettingRow>
    </>
  );
}

/** A finish order is one round placing every seat: no rounds, target or score to set. */
function NoRules(): null {
  return null;
}

function roundLabels(tr: Dict): GoalLabels {
  return { down: tr.roundWords.round.oneLess, up: tr.roundWords.round.oneMore, none: tr.newGame.noLimit };
}
