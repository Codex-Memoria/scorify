import React from 'react';
import { FloorAtZeroToggle } from '@/components/FloorAtZeroToggle';
import type { Counting } from '@/domain/game/counting';
import { canChooseQuickButtons, canFloorTotals } from '@/domain/game/scoring';
import type { TemplateDraft } from '@/domain/game/types';
import type { Stepper, UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { floorAtZeroChosen } from '@/features/library/utils/templateDraft';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { StepButton } from '@/ui/buttons/StepButton';
import { StepValue } from '@/ui/buttons/StepValue';
import { NumberField } from '@/ui/forms/NumberField';
import { SettingRow } from '@/ui/forms/SettingRow';
import { Toggle } from '@/ui/forms/Toggle';
import { ToggleRow } from '@/ui/forms/ToggleRow';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';

/** The game being edited, how it is counted, how to change it, and its score step and player steppers. */
export interface EntrySettingsProps {
  readonly draft: TemplateDraft;
  readonly counting: Counting;
  readonly update: UpdateDraft;
  readonly scoreStep: Stepper;
  readonly minPlayers: Stepper;
  readonly maxPlayers: Stepper;
}

type ScoreEntryRowsProps = Pick<EntrySettingsProps, 'draft' | 'update' | 'scoreStep'>;

interface PlayerBoundProps {
  readonly label: string;
  readonly value: number;
  readonly stepper: Stepper;
}

/** Room for the widest step (1 000), so its steppers stay put as it changes. */
const STEP_VALUE_MIN_WIDTH_PT = 44;
/** Two digits, so the steppers beside a player count stay put as it changes. */
const BOUND_VALUE_MIN_WIDTH_PT = 24;

/** The rows each way of counting enters its rounds with, above the players. */
const ENTRY_ROWS: Readonly<Record<Counting, ((props: Readonly<ScoreEntryRowsProps>) => React.JSX.Element) | undefined>> = {
  points: ScoreEntryRows,
  wins: undefined,
  finishOrder: TeamPlayRow,
  perPoint: TeamPlayRow,
};

/**
 * How rounds are entered: negative scores, a fixed round total, teams, dealer, step, quick buttons and players. A
 * game counted in wins types no score, so only its players remain; a finish order and a point race keep the teams too.
 */
export function EntrySettings({ draft, counting, update, scoreStep, minPlayers, maxPlayers }: Readonly<EntrySettingsProps>): React.JSX.Element {
  const tr = useT();
  const EntryRows = ENTRY_ROWS[counting];
  return (
    <Column gap="sm">
      <Label heading>{counting === 'points' ? tr.template.entry : tr.template.matchSection}</Label>
      <Card style={{ overflow: 'hidden' }}>
        {EntryRows ? <EntryRows draft={draft} update={update} scoreStep={scoreStep} /> : null}
        <SettingRow title={tr.template.players} last>
          <Score size="callout">{`${draft.minPlayers} – ${draft.maxPlayers}`}</Score>
        </SettingRow>
      </Card>
      <Row gap="lg">
        <PlayerBound label={tr.template.min} value={draft.minPlayers} stepper={minPlayers} />
        <PlayerBound label={tr.template.max} value={draft.maxPlayers} stepper={maxPlayers} />
      </Row>
    </Column>
  );
}

/** The rows of a points sheet: negative scores, round total, teams, dealer, score step and quick buttons. */
function ScoreEntryRows({ draft, update, scoreStep }: Readonly<ScoreEntryRowsProps>): React.JSX.Element {
  const tr = useT();
  return (
    <>
      <ToggleRow title={tr.template.negative} value={draft.allowNegative} onChange={(allowNegative) => update({ allowNegative })} />
      {canFloorTotals(draft) ? <FloorAtZeroToggle value={!!draft.floorAtZero} onChange={(floored) => update(floorAtZeroChosen(floored))} /> : null}
      <SettingRow title={tr.template.roundTotal} sub={tr.template.roundTotalSub} namedByControls>
        <NumberField
          value={draft.roundTotal}
          onChange={(roundTotal) => update({ roundTotal })}
          label={tr.template.valueOf(tr.template.roundTotal)}
          isValid={() => true}
          allowNegative
        />
        <Toggle
          label={tr.template.roundTotal}
          hint={tr.template.roundTotalSub}
          value={draft.roundTotal !== undefined}
          onChange={(on) => update(on ? { roundTotal: 0 } : { clear: 'roundTotal' })}
        />
      </SettingRow>
      <TeamPlayRow draft={draft} update={update} />
      <ToggleRow
        title={tr.template.rotatingDealer}
        sub={tr.template.rotatingDealerSub}
        value={!!draft.rotatingDealer}
        onChange={(on) => update(on ? { rotatingDealer: true } : { clear: 'rotatingDealer' })}
      />
      <SettingRow title={tr.template.step}>
        <StepButton size="sm" symbol="−" label={tr.template.stepDown} onPress={scoreStep.lower} />
        <StepValue value={draft.scoreStep} size="callout" minWidthPt={STEP_VALUE_MIN_WIDTH_PT} />
        <StepButton size="sm" symbol="+" label={tr.template.stepUp} onPress={scoreStep.raise} />
      </SettingRow>
      {canChooseQuickButtons(draft) ? (
        <ToggleRow
          title={tr.template.quickButtons}
          sub={tr.template.quickButtonsSub}
          value={draft.quickButtons}
          onChange={(quickButtons) => update({ quickButtons })}
        />
      ) : null}
    </>
  );
}

/** Whether the game is played in teams, which are composed at launch; a team is one seat for every way of counting. */
function TeamPlayRow({ draft, update }: Readonly<Pick<EntrySettingsProps, 'draft' | 'update'>>): React.JSX.Element {
  const tr = useT();
  return (
    <ToggleRow
      title={tr.template.teamPlay}
      sub={tr.template.teamPlaySub}
      value={!!draft.teamPlay}
      onChange={(on) => update(on ? { teamPlay: true } : { clear: 'teamPlay' })}
    />
  );
}

/** A min or max players stepper, shown under the compact summary row. */
function PlayerBound({ label, value, stepper }: Readonly<PlayerBoundProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row flex={1} align="center" justify="space-between" gap="sm">
      <Body size="small" color={th.colors.onBgMuted}>
        {label}
      </Body>
      <Row align="center" gap="sm">
        <StepButton size="sm" symbol="−" label={tr.template.oneLess(label)} onPress={stepper.lower} />
        <StepValue size="callout" color={th.colors.onBg} minWidthPt={BOUND_VALUE_MIN_WIDTH_PT}>
          {value}
        </StepValue>
        <StepButton size="sm" symbol="+" label={tr.template.oneMore(label)} onPress={stepper.raise} />
      </Row>
    </Row>
  );
}
