import React from 'react';
import { View } from 'react-native';
import { boxName } from '@/catalog/guides';
import type { EndOpening } from '@/domain/game/rulesAmendment';
import type { ExpansionEdit } from '@/utils/expansionEdit';
import type { RulesEdit } from '@/utils/rulesEdit';
import { useI18n, useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { ToggleRow } from '@/ui/forms/ToggleRow';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { Label } from '@/ui/typography/Label';
import { BabyfootBarRules } from '@/components/BabyfootBarRules';
import { CountingNote } from '@/components/CountingNote';
import { DartsRules } from '@/components/DartsRules';
import { PerPointRules } from '@/components/PerPointRules';
import { QuickRules } from '@/components/QuickRules';
import { RoundLimitRow } from '@/components/RoundLimitRow';
import { TargetRow } from '@/components/TargetRow';

const NO_EXPANSION: readonly ExpansionEdit[] = [];

/** The rules being set and what each control changes (rulesEditOf), with the game's expansions when it has some. */
export interface RulesCardProps {
  readonly edit: RulesEdit;
  readonly expansions?: readonly ExpansionEdit[];
  /** Which ends of a game under way can still change: the card then shows them alone. */
  readonly end?: EndOpening | undefined;
}

interface EditProps {
  readonly edit: RulesEdit;
}

interface EndGoalsProps extends EditProps {
  readonly end: EndOpening;
}

/**
 * The rules card of a game: its target, or a darts game's start and how it is played, and its round
 * limit, adjustable for this game only, or the counting, win condition and goals of a quick game; once
 * a round is played, only when the game ends.
 */
export function RulesCard({ edit, expansions = NO_EXPANSION, end }: Readonly<RulesCardProps>): React.JSX.Element {
  const th = useTheme();
  const { tr, locale } = useI18n();
  return (
    <Card style={{ overflow: 'hidden' }}>
      <Label color={th.colors.textMuted} style={{ paddingTop: th.space.md, paddingHorizontal: th.space.lg }}>
        {tr.newGame.rulesTitle}
      </Label>
      {expansions.map(({ name, isPlayed, choose }) => (
        <ToggleRow
          key={name.en}
          title={tr.newGame.expansion(boxName(name, locale))}
          sub={tr.newGame.expansionHint}
          value={isPlayed}
          onChange={choose}
        />
      ))}
      <CardGoals edit={edit} end={end} />
    </Card>
  );
}

/** What the card lets the game set, then how it changes the game's own rules; a quick game has none to compare with. */
function CardGoals({ edit, end }: Readonly<Omit<RulesCardProps, 'expansions'>>): React.JSX.Element {
  if (!end && !edit.fromTemplate) return <QuickRules edit={edit} />;

  return (
    <>
      {end ? <EndGoals edit={edit} end={end} /> : <TemplateGoals edit={edit} />}
      <ChangeNote edit={edit} />
    </>
  );
}

/** Says a changed target or round limit makes this game shorter or longer; nothing while they are the game's own. */
function ChangeNote({ edit }: Readonly<EditProps>): React.JSX.Element | null {
  const th = useTheme();
  const tr = useT();
  if (!edit.change) return null;

  return (
    <View style={{ backgroundColor: th.colors.primarySoft, paddingVertical: th.space.md, paddingHorizontal: th.space.lg }}>
      <Body size="footnote" color={th.colors.accentStrong}>
        {edit.change === 'shorter' ? tr.newGame.shorter : tr.newGame.longer}
        {tr.newGame.modifiedNote}
      </Body>
    </View>
  );
}

/** The ends that can still change once a round is played, a point race keeping its target between its bounds. */
function EndGoals({ edit, end }: Readonly<EndGoalsProps>): React.JSX.Element {
  if (edit.counting === 'perPoint') return <PerPointRules edit={edit} choosesPressWorth={false} />;

  return (
    <>
      {end.target ? <TargetRow edit={edit} last={!end.roundLimit} /> : null}
      {end.roundLimit ? <RoundLimitRow edit={edit} last /> : null}
    </>
  );
}

/**
 * What the game lets this game adjust: the target and round limit, a point race's press and target, a baby-foot game's bar
 * rules, a darts game's start, or nothing but a note for a finish order and a game scored at the end.
 */
function TemplateGoals({ edit }: Readonly<EditProps>): React.JSX.Element {
  const tr = useT();
  // A darts game limits its visits rather than its rounds, each of which is one visit (checkEnd).
  if (edit.rules.calculator === 'darts') return <DartsRules edit={edit} />;
  if (edit.counting === 'perPoint') return <PerPointRules edit={edit} />;
  // A finish order is one round placing every seat: a target or a round limit would never apply.
  if (edit.counting === 'finishOrder') return <CountingNote text={tr.rules.finishOrderNote} />;
  // A game scored at the end stops at its only count, before a target or a round limit could apply (checkEnd).
  if (edit.rules.finalScoring) return <CountingNote text={tr.template.finalScoringSub} />;
  const hasBarRules = edit.rules.calculator === 'babyfoot';
  return (
    <>
      <TargetRow edit={edit} />
      <RoundLimitRow edit={edit} last={!hasBarRules} />
      {hasBarRules ? <BabyfootBarRules edit={edit} /> : null}
    </>
  );
}
