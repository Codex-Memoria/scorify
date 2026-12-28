import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { UndoButton } from '@/features/round-entry/components/UndoButton';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { BigScore } from '@/features/round-entry/components/BigScore';
import { GoalSegments } from '@/features/round-entry/components/GoalSegments';
import { LogChip } from '@/features/round-entry/components/LogChip';
import { MatchLength } from '@/features/round-entry/match/components/MatchLength';
import { PendingRail } from '@/features/round-entry/match/components/PendingRail';
import type { ScoreButtonProps } from '@/features/round-entry/components/ScoreButton';
import { ScoreButton } from '@/features/round-entry/components/ScoreButton';
import { useBabyfootSheetScreen } from '@/features/round-entry/match/hooks/useBabyfootSheetScreen';
import type { BabyfootSide, MatchLogEntry } from '@/features/round-entry/match/utils/babyfootView';
import { useT } from '@/i18n';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

interface GoalLaneProps {
  readonly side: BabyfootSide;
  readonly length: number;
  readonly goalValue: number;
  readonly isOver: boolean;
  readonly hasDemi: boolean;
  readonly hasGamelle: boolean;
  readonly onGoal: () => void;
  readonly onDemi: () => void;
  readonly onGamelle: () => void;
}

interface GoalLogProps {
  readonly entries: readonly MatchLogEntry[];
  readonly text: string;
}

/** Three segments, each wide enough for a two-digit goal count. */
const LENGTH_PICKER_WIDTH_PT = 180;

/** Baby-foot match sheet, a row of segments per side, filled from the left as goals go in, the demis in play between the sides. */
export default function BabyfootSheetScreen(): React.JSX.Element {
  const sheet = useBabyfootSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={sheet.validateLabel}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <MatchLength
        lengths={sheet.lengths}
        value={sheet.length}
        isStarted={sheet.isStarted}
        width={LENGTH_PICKER_WIDTH_PT}
        labelOf={String}
        onChange={sheet.setLength}
      />
      <Column gap="sm">
        {sheet.sides.map((side, index) => (
          <React.Fragment key={side.participant.id}>
            {index === 1 ? <PendingRail demis={sheet.pendingDemis} text={sheet.pendingText} /> : null}
            <GoalLane
              side={side}
              length={sheet.length}
              goalValue={sheet.goalValue}
              isOver={sheet.isOver}
              hasDemi={sheet.hasDemi}
              hasGamelle={sheet.hasGamelle}
              onGoal={() => sheet.scoreGoal(side.participant.id)}
              onDemi={() => sheet.scoreDemi(side.participant.id)}
              onGamelle={() => sheet.scoreGamelle(side.participant.id)}
            />
          </React.Fragment>
        ))}
      </Column>
      <UndoButton label={sheet.undoLabel} onPress={sheet.undoLast} />
      <GoalLog entries={sheet.log} text={sheet.logText} />
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}

/** A side's lane: its goals as segments, the button that scores one, and the demi and gamelle it suffers. */
function GoalLane({ side, length, goalValue, isOver, hasDemi, hasGamelle, onGoal, onDemi, onGamelle }: Readonly<GoalLaneProps>): React.JSX.Element {
  const tr = useT();
  // At the largest text size a half-width button breaks « Gamelle » mid-word (decision 0014): they stack.
  const Secondary = useTextScale() === 'largest' ? Column : Row;
  return (
    <SeatCard name={side.name} seat={side.participant} renderTrailing={(ink) => <BigScore side={side.name} value={side.goals} ink={ink} />}>
      <GoalSegments count={length} filled={side.goals} color={side.participant.color} />
      <ScoreButton
        label={tr.match.goal}
        detail={`+${goalValue}`}
        a11yLabel={tr.match.goalA11y(side.name)}
        color={side.participant.color}
        height="goal"
        disabled={isOver}
        onPress={onGoal}
      />
      {hasDemi || hasGamelle ? (
        <Secondary gap="md">
          {hasDemi ? (
            <SecondaryButton
              label={tr.match.demi}
              a11yLabel={tr.match.demiA11y(side.name)}
              color={side.participant.color}
              disabled={isOver}
              onPress={onDemi}
            />
          ) : null}
          {hasGamelle ? (
            <SecondaryButton
              label={tr.match.gamelle}
              a11yLabel={tr.match.gamelleA11y(side.name)}
              color={side.participant.color}
              disabled={isOver}
              onPress={onGamelle}
            />
          ) : null}
        </Secondary>
      ) : null}
    </SeatCard>
  );
}

/** A demi or a gamelle: the side's colour on the card's surface, one of two sharing a line. */
function SecondaryButton(props: Readonly<Omit<ScoreButtonProps, 'tone' | 'height'>>): React.JSX.Element {
  return (
    <Column flex={1}>
      <ScoreButton {...props} tone="outline" height="side" />
    </Column>
  );
}

/** The events in the order they went in, as the sides' initials; hidden from screen readers, which read the count. */
function GoalLog({ entries, text }: Readonly<GoalLogProps>): React.JSX.Element {
  const tr = useT();
  return (
    <FormCard gap="sm">
      <Title size="title">{tr.match.log}</Title>
      {entries.length > 0 ? (
        <Row wrap gap="xs" aria-hidden>
          {entries.map((entry, i) => (
            // An event has no identity beyond its place in the match.
            <LogChip key={i} text={entry.letter} color={entry.color} />
          ))}
        </Row>
      ) : null}
      <Body size="small" muted>
        {text}
      </Body>
    </FormCard>
  );
}
