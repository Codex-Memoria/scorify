import React from 'react';
import { View } from 'react-native';
import type { TeamIndex } from '@/domain/game/seats';
import { TEAM_INDEXES } from '@/domain/game/seats';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { ScoreInput } from '@/features/round-entry/components/ScoreInput';
import { useT } from '@/i18n';
import { parseScore } from '@/lib/parseNumber';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Pressable } from '@/ui/buttons/Pressable';
import { StepButton } from '@/ui/buttons/StepButton';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Row } from '@/ui/layout/Row';
import { StackingRow } from '@/ui/layout/StackingRow';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { SplitSlider } from '@/features/round-entry/components/SplitSlider';

/** Both teams, the left team's card points, and which team, if any, took every trick. */
export interface CardPointsCardProps {
  readonly teams: readonly [SplitTeam, SplitTeam];
  /** The card points of a deal, which the teams share. */
  readonly total: number;
  /** What the total takes in, next to the title. */
  readonly note?: string | undefined;
  /** The left team's card points. */
  readonly left: number;
  readonly onChange: (left: number) => void;
  /** Moves the left team's points by `delta`; the other team has the rest. */
  readonly onStep: (delta: number) => void;
  readonly capot: TeamIndex | undefined;
  /** Gives a team every trick, or takes the capot back from it. */
  readonly onToggleCapot: (team: TeamIndex) => void;
  /** What the game calls a team's every trick, on its button. */
  readonly capotOf: (team: string) => string;
}

/** A team as the split shows it. */
export interface SplitTeam {
  readonly name: string;
  readonly color: number;
}

type CapotRowProps = Pick<CardPointsCardProps, 'teams' | 'capot' | 'onToggleCapot' | 'capotOf'>;

interface CapotButtonProps {
  readonly label: string;
  readonly isOn: boolean;
  readonly onPress: () => void;
}

interface TeamPointsProps {
  readonly team: SplitTeam;
  readonly points: number;
  readonly locked: boolean;
  readonly onSet: (points: number) => void;
}

interface TeamSteppersProps extends Pick<TeamPointsProps, 'team' | 'locked'> {
  readonly onStep: (delta: number) => void;
}

/** Fits « 162 » at the field's `headline` size. */
const FIELD_WIDTH_PT = 76;

/**
 * A deal's card points between the two teams: typed, stepped a point at a time
 * or slid along the bar. A capot gives one team all of them and locks the rest.
 */
export function CardPointsCard({
  teams,
  total,
  note,
  left,
  onChange,
  onStep,
  capot,
  onToggleCapot,
  capotOf,
}: Readonly<CardPointsCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const shown = shownPoints({ left, total, capot });
  const points = [shown, total - shown] as const;
  const locked = capot !== undefined;
  const clamped = (v: number) => Math.min(total, Math.max(0, v));
  /** Sets one team's points; the other team has the rest. */
  const set = (team: TeamIndex, v: number) => onChange(team === 0 ? clamped(v) : total - clamped(v));
  return (
    <FormCard>
      <SplitTitle note={note} />
      <Row align="center" justify="space-between">
        <PointsField team={teams[0]} points={points[0]} locked={locked} onSet={(v) => set(0, v)} />
        <Body size="small" muted>
          {tr.belote.outOf(total)}
        </Body>
        <PointsField team={teams[1]} points={points[1]} locked={locked} onSet={(v) => set(1, v)} />
      </Row>
      <SplitSlider
        value={shown}
        total={total}
        onChange={onChange}
        leftColor={playerColor(th, teams[0].color).bg}
        rightColor={playerColor(th, teams[1].color).bg}
        label={tr.belote.split}
        valueText={`${teams[0].name} ${points[0]}, ${teams[1].name} ${points[1]}`}
        disabled={locked}
      />
      <Row justify="space-between">
        {TEAM_INDEXES.map((i) => (
          <TeamSteppers key={i} team={teams[i]} locked={locked} onStep={(delta) => onStep(i === 0 ? delta : -delta)} />
        ))}
      </Row>
      <CapotRow teams={teams} capot={capot} onToggleCapot={onToggleCapot} capotOf={capotOf} />
    </FormCard>
  );
}

function SplitTitle({ note }: Readonly<Pick<CardPointsCardProps, 'note'>>): React.JSX.Element {
  const tr = useT();
  return (
    <View>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.belote.cardPoints}
      </Title>
      {note === undefined ? null : (
        <Body size="small" muted>
          {note}
        </Body>
      )}
    </View>
  );
}

/** The left team's points as shown: all or none of them under a capot. */
function shownPoints({ left, total, capot }: Readonly<Pick<CardPointsCardProps, 'left' | 'total' | 'capot'>>): number {
  if (capot === undefined) return left;
  return capot === 0 ? total : 0;
}

function PointsField({ team, points, locked, onSet }: Readonly<TeamPointsProps>): React.JSX.Element {
  const tr = useT();
  return (
    <ScoreInput
      value={String(points)}
      onChangeText={(text) => onSet(parseScore(text) ?? 0)}
      editable={!locked}
      takes="counts"
      label={tr.belote.teamPoints(team.name)}
      widthPt={FIELD_WIDTH_PT}
      size="headline"
    />
  );
}

function TeamSteppers({ team, locked, onStep }: Readonly<TeamSteppersProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Row gap="sm">
      <StepButton symbol="−" label={tr.belote.pointLess(team.name)} onPress={() => onStep(-1)} disabled={locked} />
      <StepButton symbol="+" label={tr.belote.pointMore(team.name)} onPress={() => onStep(1)} disabled={locked} />
    </Row>
  );
}

function CapotRow({ teams, capot, onToggleCapot, capotOf }: Readonly<CapotRowProps>): React.JSX.Element {
  return (
    <StackingRow gap="sm">
      {TEAM_INDEXES.map((i) => (
        <CapotButton key={i} label={capotOf(teams[i].name)} isOn={capot === i} onPress={() => onToggleCapot(i)} />
      ))}
    </StackingRow>
  );
}

function CapotButton({ label, isOn, onPress }: Readonly<CapotButtonProps>): React.JSX.Element {
  const th = useTheme();
  const isStacked = useTextScale() === 'largest';
  const look = optionFrame(th, isOn);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="togglebutton"
      accessibilityLabel={label}
      accessibilityState={{ checked: isOn }}
      style={{
        flex: isStacked ? undefined : 1,
        minHeight: th.size.touch,
        alignItems: 'center',
        justifyContent: 'center',
        padding: th.space.sm,
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <Body size="body" weight={isOn ? 'bold' : 'medium'} color={look.ink} style={{ textAlign: 'center' }}>
        {label}
      </Body>
    </Pressable>
  );
}
