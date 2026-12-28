import React from 'react';
import { ArrowUpDown } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Tappable } from '@/ui/buttons/Tappable';
import type { ScoreFieldRules } from '@/features/round-entry/utils/scoreGuidance';
import { scoreGuidance } from '@/features/round-entry/utils/scoreGuidance';
import { suffixLine } from '@/features/round-entry/utils/noteSuffix';

/** What the scores take, the rest of the note, and the switch between entering and reordering the seats. */
export interface RoundNoteProps extends ScoreFieldRules {
  /** What follows the guidance, built by `noteSuffixOf`: the dealer, what is left of the round total, the deduced-score notice, the gap. */
  readonly suffix: string;
  readonly reordering: boolean;
  /** Only the suffix, which follows the scores as they are typed: the guidance and the switch give way. */
  readonly isCompact: boolean;
  readonly onToggleOrder: () => void;
}

interface StepTextProps {
  readonly prefix: string;
  readonly amount: string;
}

interface OrderToggleProps {
  readonly reordering: boolean;
  readonly onPress: () => void;
}

interface NoteBodyProps {
  readonly children: React.ReactNode;
}

/** The line under the round sheet's header: what the scores take, or how to reorder, and the « Ordre » switch; compact, only the suffix. */
export function RoundNote({ allowNegative, step, suffix, reordering, isCompact, onToggleOrder }: Readonly<RoundNoteProps>): React.JSX.Element | null {
  if (isCompact) return suffix ? <CompactNote suffix={suffix} /> : null;
  return (
    <Row align="center" gap="sm" paddingX="lg" paddingTop="sm">
      <NoteText allowNegative={allowNegative} step={step} suffix={suffix} reordering={reordering} />
      <OrderToggle reordering={reordering} onPress={onToggleOrder} />
    </Row>
  );
}

function CompactNote({ suffix }: Readonly<Pick<RoundNoteProps, 'suffix'>>): React.JSX.Element {
  return (
    <Row paddingX="lg" paddingTop="sm">
      <NoteBody>{suffixLine(suffix)}</NoteBody>
    </Row>
  );
}

function NoteBody({ children }: Readonly<NoteBodyProps>): React.JSX.Element {
  return (
    <Body size="small" tone="page" muted style={{ flex: 1 }}>
      {children}
    </Body>
  );
}

function NoteText({
  allowNegative,
  step,
  suffix,
  reordering,
}: Readonly<Pick<RoundNoteProps, 'allowNegative' | 'step' | 'suffix' | 'reordering'>>): React.JSX.Element {
  const tr = useT();
  if (reordering) return <NoteBody>{tr.round.reorderNote}</NoteBody>;
  const guidance = scoreGuidance(tr, { allowNegative, step });
  return (
    <NoteBody>
      {guidance.lead}
      {guidance.step ? <StepText prefix={guidance.step.prefix} amount={guidance.step.amount} /> : null}
      {suffix}
    </NoteBody>
  );
}

/** The step written after the lead, its amount set apart as a score. */
function StepText({ prefix, amount }: Readonly<StepTextProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <>
      {prefix}
      <Score size="small" color={th.colors.onBgMuted}>
        {amount}
      </Score>
    </>
  );
}

function OrderToggle({ reordering, onPress }: Readonly<OrderToggleProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={reordering ? tr.round.orderDoneA11y : tr.round.orderA11y}
      hitSlop={th.space.sm}
      style={{ minHeight: th.size.touch, flexDirection: 'row', alignItems: 'center', gap: th.space.xs }}
    >
      {reordering ? null : <ArrowUpDown size={th.size.iconSm} color={th.colors.onBg} strokeWidth={th.stroke.bold} />}
      <Body size="small" weight="bold" color={th.colors.onBg}>
        {reordering ? tr.round.done : tr.round.order}
      </Body>
    </Tappable>
  );
}
