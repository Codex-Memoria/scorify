import React from 'react';
import type { Distance, Safety } from '@/domain/rulesets/mille-bornes/milleBornes';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import { SeatScoreFooter } from '@/features/round-entry/components/SeatScoreFooter';
import type { FinishView, MilleBornesSide } from '@/features/round-entry/mille-bornes/hooks/useMilleBornesSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { DistanceRow } from './DistanceRow';
import { RoadGauge } from './RoadGauge';
import { SafetyGrid } from './SafetyGrid';

/** A side of the hand, the finished trip's bonuses, and what its cards do. */
export interface SideCardProps {
  readonly side: MilleBornesSide;
  readonly finish: FinishView;
  readonly onAdd: (distance: Distance) => void;
  readonly onReset: () => void;
  readonly onSafety: (card: Safety) => void;
}

interface FinishPanelProps {
  readonly finish: FinishView;
}

/** A side's card on the 1000 Bornes sheet: its road, distance cards and safeties, the trip's bonuses once at 1000 km, and its score. */
export function SideCard({ side, finish, onAdd, onReset, onSafety }: Readonly<SideCardProps>): React.JSX.Element {
  const tr = useT();
  return (
    <SeatCard
      name={side.name}
      seat={side.participant}
      renderTrailing={(ink) => (
        <Score size="titleLarge" color={ink}>
          {tr.milleBornes.kmText(side.km)}
        </Score>
      )}
      footer={<SeatScoreFooter text={tr.milleBornes.summary(side.run.safeties, side.run.coupsFourres)} score={side.score} />}
    >
      <RoadGauge km={side.km} color={side.participant.color} />
      <DistanceRow sideName={side.name} cards={side.distances} onAdd={onAdd} onReset={onReset} />
      <SafetyGrid sideName={side.name} cards={side.safeties} onTap={onSafety} />
      {side.isFinished ? <FinishPanel finish={finish} /> : null}
    </SeatCard>
  );
}

/** The trip's bonuses: the delayed action to tick, and whether the trip was safe or a shut-out. */
function FinishPanel({ finish }: Readonly<FinishPanelProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="sm">
      <Body weight="bold">{tr.milleBornes.tripDone}</Body>
      <OptionSwitch
        label={tr.milleBornes.delayedAction}
        sub={tr.milleBornes.delayedActionSub}
        isOn={finish.isDelayedAction}
        onPress={finish.toggleDelayedAction}
      />
      <Body size="small" muted>
        {finish.safeTrip ? tr.milleBornes.safeTripYes : tr.milleBornes.safeTripNo}
      </Body>
      {finish.shutOut ? (
        <Body size="small" weight="bold" color={th.colors.successText}>
          {tr.milleBornes.shutOut}
        </Body>
      ) : null}
    </Column>
  );
}
