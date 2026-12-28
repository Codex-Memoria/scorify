import React from 'react';
import { TargetEndChoice } from '@/components/TargetEndChoice';
import { traitsOf } from '@/domain/game/calculators';
import type { Counting } from '@/domain/game/counting';
import { canChooseTargetEnd, targetEndOf } from '@/domain/game/targetEnd';
import type { Rules, TemplateDraft } from '@/domain/game/types';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { targetEndChosen } from '@/features/library/utils/templateDraft';
import { useT } from '@/i18n';
import type { Dict } from '@/i18n';
import { roundWordingOf } from '@/utils/roundWording';
import { NumberField } from '@/ui/forms/NumberField';
import { SettingRow } from '@/ui/forms/SettingRow';
import { Toggle } from '@/ui/forms/Toggle';
import { ToggleRow } from '@/ui/forms/ToggleRow';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** The game being edited, how it is counted, how to change it, and its target and round limit switches. */
export interface AutoEndSettingsProps {
  readonly draft: TemplateDraft;
  /** Points or wins: a finish order has nothing to set here (`FinishOrderEnd`), a point race has its own rows (`PointRaceEnd`). */
  readonly counting: Extract<Counting, 'points' | 'wins'>;
  readonly update: UpdateDraft;
  readonly switchTarget: (on: boolean) => void;
  readonly switchRoundLimit: (on: boolean) => void;
}

/** What the target and round limit rows say, in points or in wins. */
interface EndLabels {
  readonly target: string;
  readonly targetSub: string | undefined;
  readonly rounds: string;
  readonly roundsSub: string;
}

/** A round count, of three digits at most in practice: narrower than a score field. */
const ROUNDS_FIELD_WIDTH_PT = 72;

/** When a game ends by itself: a target, a number of rounds, or final scoring in points; wins say how a round is counted. */
export function AutoEndSettings({ draft, counting, update, switchTarget, switchRoundLimit }: Readonly<AutoEndSettingsProps>): React.JSX.Element {
  const tr = useT();
  const labels = endLabels(tr, counting, draft);
  const inWins = counting === 'wins';
  return (
    <Column gap="sm">
      <Label heading>{tr.template.autoEnd}</Label>
      <Card style={{ overflow: 'hidden' }}>
        <SettingRow title={labels.target} sub={labels.targetSub} namedByControls>
          <NumberField value={draft.targetScore} onChange={(targetScore) => update({ targetScore })} label={tr.template.valueOf(labels.target)} />
          <Toggle label={labels.target} hint={labels.targetSub} value={draft.targetScore !== undefined} onChange={switchTarget} />
        </SettingRow>
        {canChooseTargetEnd(draft) ? <TargetEndChoice value={targetEndOf(draft)} onChange={(end) => update(targetEndChosen(end))} /> : null}
        {/* A darts round is one visit: a darts game limits each player's visits instead (DartsVariants.visits). */}
        {traitsOf(draft).roundLimit ? (
          <SettingRow title={labels.rounds} sub={labels.roundsSub} namedByControls last={inWins}>
            <NumberField
              value={draft.maxRounds}
              onChange={(maxRounds) => update({ maxRounds })}
              label={tr.template.valueOf(labels.rounds)}
              format={String}
              widthPt={ROUNDS_FIELD_WIDTH_PT}
            />
            <Toggle label={labels.rounds} hint={labels.roundsSub} value={draft.maxRounds !== undefined} onChange={switchRoundLimit} />
          </SettingRow>
        ) : null}
        {inWins ? null : (
          <ToggleRow
            title={tr.template.finalScoring}
            sub={tr.template.finalScoringSub}
            value={!!draft.finalScoring}
            onChange={(on) => update(on ? { finalScoring: true } : { clear: 'finalScoring' })}
            last
          />
        )}
      </Card>
      {inWins ? (
        <Body size="footnote" muted>
          {tr.rules.winsNote}
        </Body>
      ) : null}
    </Column>
  );
}

function endLabels(tr: Dict, counting: AutoEndSettingsProps['counting'], rules: Readonly<Pick<Rules, 'calculator' | 'targetScore'>>): EndLabels {
  const target = rules.targetScore;
  if (counting === 'points') {
    return {
      target: tr.template.target,
      targetSub: tr.template.targetSub,
      rounds: roundWordingOf(tr, rules).countLabel,
      roundsSub: tr.template.roundsSub,
    };
  }
  return {
    target: tr.rules.winsTarget,
    targetSub: target === undefined ? undefined : tr.rules.winsTargetHint(target),
    rounds: tr.rules.roundsToPlay,
    roundsSub: tr.rules.roundsToPlayHint,
  };
}
