import React from 'react';
import type { DartsInput, DartsVariants } from '@/domain/game/types';
import type { DartsGoal } from '@/domain/rulesets/darts/darts';
import { dartsGoal, dartsSheetSettings, dartsStarts, dartsVisitLimits } from '@/domain/rulesets/darts/darts';
import { Choice, useStackedChoices } from '@/components/Choice';
import type { RulesEdit } from '@/utils/rulesEdit';
import { useT } from '@/i18n';
import { useScreenReaderEnabled } from '@/ui/feedback/useScreenReaderEnabled';
import { Segmented } from '@/ui/forms/Segmented';
import { ToggleRow } from '@/ui/forms/ToggleRow';

/** The darts game's rules being set and what each control changes (rulesEditOf). */
export interface DartsRulesProps {
  readonly edit: RulesEdit;
}

/** The variants to change, a change given as the variants it sets. */
interface SetDartsProps {
  readonly setDarts: (change: DartsVariants) => void;
}

interface EntryExitProps extends SetDartsProps {
  readonly goal: DartsGoal;
}

interface InputChoiceProps extends SetDartsProps {
  readonly input: DartsInput;
}

/**
 * A darts game's rules for this game: its start, how a player starts scoring and finishes, the visits each throws at most,
 * whether the sheet helps to finish, and where the darts go in first.
 */
export function DartsRules({ edit }: Readonly<DartsRulesProps>): React.JSX.Element {
  const tr = useT();
  const goal = dartsGoal(edit.rules);
  const { help, input } = dartsSheetSettings(edit.rules);
  const stacked = useStackedChoices();
  return (
    <>
      <Choice title={tr.darts.startTitle}>
        <Segmented
          label={tr.darts.startTitle}
          options={dartsStarts(edit.savedTarget).map((start) => ({ value: String(start), label: String(start) }))}
          value={String(goal.start)}
          onChange={(start) => edit.setTarget(Number(start))}
          stacked={stacked}
        />
      </Choice>
      <EntryExitChoices goal={goal} setDarts={edit.setDarts} />
      <VisitLimitChoice edit={edit} />
      <ToggleRow title={tr.darts.help} sub={tr.darts.helpHint} value={help} onChange={(next) => edit.setDarts({ help: next })} />
      <InputChoice input={input} setDarts={edit.setDarts} />
    </>
  );
}

/** How a player starts scoring, and how they finish, what each asks said under it. */
function EntryExitChoices({ goal, setDarts }: Readonly<EntryExitProps>): React.JSX.Element {
  const tr = useT();
  const stacked = useStackedChoices();
  return (
    <>
      <Choice title={tr.darts.entryTitle} hint={tr.darts.entryHints[goal.entry]}>
        <Segmented<DartsGoal['entry']>
          label={tr.darts.entryTitle}
          options={[
            { value: 'straight', label: tr.darts.entries.straight },
            { value: 'double', label: tr.darts.entries.double },
          ]}
          value={goal.entry}
          onChange={(entry) => setDarts({ entry })}
          stacked={stacked}
        />
      </Choice>
      <Choice title={tr.darts.exitTitle} hint={tr.darts.exitHints[goal.exit]}>
        <Segmented<DartsGoal['exit']>
          label={tr.darts.exitTitle}
          options={[
            { value: 'straight', label: tr.darts.exitChoices.straight },
            { value: 'double', label: tr.darts.exitChoices.double },
            { value: 'master', label: tr.darts.exitChoices.master },
          ]}
          value={goal.exit}
          onChange={(exit) => setDarts({ exit })}
          stacked={stacked}
        />
      </Choice>
    </>
  );
}

/** The visit limit's value for no limit. */
const NO_LIMIT = 'none';

/** The visits each player throws at most, after which the lowest score left wins; none by default. */
function VisitLimitChoice({ edit }: Readonly<Pick<DartsRulesProps, 'edit'>>): React.JSX.Element {
  const tr = useT();
  const stacked = useStackedChoices();
  const visits = edit.rules.darts?.visits;
  const limits = dartsVisitLimits(visits).map((limit) => ({ value: String(limit), label: String(limit) }));
  return (
    <Choice title={tr.darts.visitsTitle} hint={tr.darts.visitsHint}>
      <Segmented
        label={tr.darts.visitsTitle}
        options={[{ value: NO_LIMIT, label: tr.darts.noVisitLimit }, ...limits]}
        value={visits === undefined ? NO_LIMIT : String(visits)}
        onChange={(next) => edit.setDartsVisits(next === NO_LIMIT ? undefined : Number(next))}
        stacked={stacked}
      />
    </Choice>
  );
}

/** Where the darts go in as the sheet opens, the other a tap away in the game; the keypad while a screen reader runs. */
function InputChoice({ input, setDarts }: Readonly<InputChoiceProps>): React.JSX.Element {
  const tr = useT();
  const stacked = useStackedChoices();
  const hint = useScreenReaderEnabled() ? tr.darts.inputScreenReaderHint : tr.darts.inputHint;
  return (
    <Choice title={tr.darts.inputTitle} hint={hint} last>
      <Segmented<DartsInput>
        label={tr.darts.inputTitle}
        options={[
          { value: 'board', label: tr.darts.board },
          { value: 'keypad', label: tr.darts.keypad },
        ]}
        value={input}
        onChange={(next) => setDarts({ input: next })}
        stacked={stacked}
      />
    </Choice>
  );
}
