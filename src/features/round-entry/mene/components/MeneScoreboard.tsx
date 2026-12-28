import React from 'react';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import { BigScore } from '@/features/round-entry/components/BigScore';
import { GoalSegments } from '@/features/round-entry/components/GoalSegments';
import type { MeneTeam } from '@/features/round-entry/mene/hooks/useMeneSheetScreen';
import { useT } from '@/i18n';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';

/** Both teams' lanes, and the target they play to. */
export interface MeneScoreboardProps {
  readonly teams: readonly MeneTeam[];
  readonly target: number | undefined;
}

interface TeamTotalProps {
  readonly team: MeneTeam;
  /** The colour SeatCard draws its band's content in. */
  readonly ink: string;
}

interface TeamLaneProps {
  readonly team: MeneTeam;
  /** The target drawn as segments, none when there is no target or too many for the width. */
  readonly segments: number | undefined;
}

/** Past this many, a segment is too narrow to tell from its neighbour on a phone. */
const SEGMENTS_MAX = 26;

/** The two teams' lanes: the total in the band, the target as segments, and what each still needs to reach it. */
export function MeneScoreboard({ teams, target }: Readonly<MeneScoreboardProps>): React.JSX.Element {
  const segments = target !== undefined && target <= SEGMENTS_MAX ? target : undefined;
  return (
    <Column gap="sm">
      {teams.map((team) => (
        <TeamLane key={team.participant.id} team={team} segments={segments} />
      ))}
    </Column>
  );
}

function TeamLane({ team, segments }: Readonly<TeamLaneProps>): React.JSX.Element {
  return (
    <SeatCard name={team.name} seat={team.participant} renderTrailing={(ink) => <TeamTotal team={team} ink={ink} />}>
      {segments === undefined ? null : <GoalSegments count={segments} filled={team.total} color={team.participant.color} />}
    </SeatCard>
  );
}

/** What the team still needs, when there is a target, then its total, in the band's ink. */
function TeamTotal({ team, ink }: Readonly<TeamTotalProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Row align="center" gap="md">
      {team.left === undefined ? null : (
        <Body size="small" color={ink}>
          {tr.mene.left(team.left)}
        </Body>
      )}
      <BigScore side={team.name} value={team.total} ink={ink} />
    </Row>
  );
}
