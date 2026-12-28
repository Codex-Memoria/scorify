import React from 'react';
import { MANILLE_COUNTS } from '@/domain/rulesets/manille/manille';
import { QuickBar } from '@/features/round-entry/components/QuickBar';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import type { ManilleCardKind, ManilleTeam, PointsMode } from '@/features/round-entry/manille/hooks/useManilleSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { StepButton } from '@/ui/buttons/StepButton';
import { Segmented } from '@/ui/forms/Segmented';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';

/** A team, the quick bar's steps, and what its controls do. */
export interface ManilleTeamCardProps {
  readonly team: ManilleTeam;
  readonly steps: readonly number[];
  readonly onStep: (delta: number) => void;
  readonly onMode: (mode: PointsMode) => void;
  readonly onCard: (kind: ManilleCardKind, delta: number) => void;
}

type TeamEntryProps = Omit<ManilleTeamCardProps, 'onMode'>;

interface CardCountProps {
  readonly kind: ManilleCardKind;
  readonly team: string;
  readonly count: number;
  readonly onStep: (delta: number) => void;
}

/** Keeps the steppers still from 0 to 8. */
const COUNT_MIN_WIDTH_PT = 22;

/** A team's card on the Manille sheet: its points set by their total or counted from its cards, and its score. */
export function ManilleTeamCard({ team, steps, onStep, onMode, onCard }: Readonly<ManilleTeamCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <SeatCard
      name={team.name}
      seat={team.participant}
      renderTrailing={(ink) => (
        <Score size="headline" color={ink}>
          {tr.manille.teamPoints(team.points)}
        </Score>
      )}
      footer={
        <>
          <Label color={th.colors.textMuted} style={{ flex: 1 }}>
            {tr.manille.score}
          </Label>
          <Score size="headline">{String(team.score)}</Score>
        </>
      }
    >
      <Segmented<PointsMode>
        label={tr.template.entry}
        options={[
          { value: 'total', label: tr.manille.byTotal },
          { value: 'count', label: tr.manille.byCount },
        ]}
        value={team.mode}
        onChange={onMode}
      />
      <TeamEntry team={team} steps={steps} onStep={onStep} onCard={onCard} />
    </SeatCard>
  );
}

/** The team's card counts while it counts, the quick bar while nobody does, else nothing. */
function TeamEntry({ team, steps, onStep, onCard }: Readonly<TeamEntryProps>): React.JSX.Element | null {
  if (team.mode === 'count') {
    return (
      <Column gap="sm">
        {MANILLE_COUNTS.map((kind) => (
          <CardCount key={kind.card} kind={kind} team={team.name} count={team.counts[kind.card] ?? 0} onStep={(delta) => onCard(kind, delta)} />
        ))}
      </Column>
    );
  }
  if (!team.stepping) return null;
  return <QuickBar steps={steps} name={team.name} onAdd={onStep} />;
}

function CardCount({ kind, team, count, onStep }: Readonly<CardCountProps>): React.JSX.Element {
  const tr = useT();
  const label = tr.manille.cards[kind.card];
  return (
    <Row align="center" gap="sm">
      <Body style={{ flex: 1 }}>{label}</Body>
      <Body size="footnote" muted>{`×${kind.worth}`}</Body>
      <StepButton size="sm" symbol="−" label={tr.manille.cardLess(label, team)} onPress={() => onStep(-1)} disabled={count === 0} />
      <Score size="lead" style={{ minWidth: COUNT_MIN_WIDTH_PT, textAlign: 'center' }}>
        {String(count)}
      </Score>
      <StepButton size="sm" symbol="+" label={tr.manille.cardMore(label, team)} onPress={() => onStep(1)} disabled={count === kind.max} />
    </Row>
  );
}
