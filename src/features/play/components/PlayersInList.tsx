import React from 'react';
import type { ParticipantId } from '@/domain/game/ids';
import { isTeam } from '@/domain/game/teams';
import type { Game } from '@/domain/game/types';
import type { ScoreSheetModel } from '@/features/play/hooks/useScoreSheet';
import { medalIn, PODIUM_PLACES, placeOfRank } from '@/features/play/utils/podiumPlaces';
import { dotted, rankDetail } from '@/features/play/utils/rankDetail';
import type { Standing } from '@/features/play/utils/standings';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { RoundsDetail } from './RoundsDetail';
import { SheetAvatar } from './SheetAvatar';
import { TotalFigure } from './TotalFigure';
import type { RoundWording } from '@/utils/roundWording';
import { roundWordingOf } from '@/utils/roundWording';

/** The game laid out one line per player, ranked, with its rounds folded under them. */
export interface PlayersInListProps {
  readonly game: Game;
  readonly sheet: ScoreSheetModel;
}

interface StandingRowProps {
  readonly standing: Standing;
  readonly words: RoundWording;
  readonly nextDealerId: ParticipantId | undefined;
  readonly first: boolean;
}

/**
 * One line per player from first to last: a medal border for the first three places, the avatar and the whole
 * name with its gap to the leader and last turn's score under it, the total at the right; then « Détail des N tours ».
 */
export function PlayersInList({ game, sheet }: Readonly<PlayersInListProps>): React.JSX.Element {
  const words = roundWordingOf(useT(), game.rulesSnapshot);

  return (
    <Column gap="md">
      <Card style={{ overflow: 'hidden' }}>
        {sheet.standings.map((standing, i) => (
          <StandingRow key={standing.row.participant.id} standing={standing} words={words} nextDealerId={sheet.nextDealerId} first={i === 0} />
        ))}
      </Card>
      {game.rounds.length > 0 ? <RoundsDetail game={game} sheet={sheet} /> : null}
    </Column>
  );
}

function StandingRow({ standing, words, nextDealerId, first }: Readonly<StandingRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { row, isLeader } = standing;
  const seatName = useParticipantName()(row.participant);
  const notes = notesOf(tr, words, standing);
  // Before its order is saved a finish order has no place and no points to read: the line is the name, and « invité » for a guest.
  const unplaced = row.participant.guestName === undefined ? [seatName] : [seatName, tr.common.guest];
  const label = standing.hasScore
    ? [rankDetail(tr, row, undefined, { seatName, team: isTeam(row.participant) }).label, ...notes].join(', ')
    : unplaced.join(', ');
  return (
    <Column
      accessible
      accessibilityLabel={label}
      gap="xxs"
      paddingX="lg"
      paddingY="md"
      style={{
        borderTopWidth: first ? 0 : 1,
        borderTopColor: th.colors.border,
        // Decorative: the order and the accessible name say the place. Every row keeps the width, so the names line up.
        borderLeftWidth: th.border.heavy,
        borderLeftColor: medalColor(th, standing),
      }}
    >
      {/* A name too wide to share the line with the total takes the line, whole; the total drops under it, at the right. */}
      <Row wrap align="center" columnGap="md" rowGap="xs">
        <Row align="center" gap="md" style={{ flexGrow: 1, flexShrink: 1 }}>
          <SheetAvatar seat={row.participant} deals={row.participant.id === nextDealerId} />
          <Body size="lead" weight="semi" style={{ flexShrink: 1 }}>
            {seatName}
          </Body>
        </Row>
        {standing.hasScore ? (
          <Column style={{ marginLeft: 'auto' }}>
            <TotalFigure total={row.total} isLeader={isLeader} />
          </Column>
        ) : null}
      </Row>
      {notes.length > 0 ? (
        <Body size="small" muted style={{ paddingLeft: th.size.avatarSm + th.space.md }}>
          {notes.reduce(dotted)}
        </Body>
      ) : null}
    </Column>
  );
}

/** The gap to the leader when there is one, then the seat's last turn: « 500 pts d'avance », « Dernier tour : 40 ». */
function notesOf(tr: Dict, words: RoundWording, { gap, lastTurnScore }: Readonly<Standing>): string[] {
  const last = lastTurnScore === undefined ? undefined : words.last(tr.format.score(lastTurnScore));
  return [gap, last].filter((note) => note !== undefined);
}

/** The podium's metal, as drawn on a card, for the first three places, ties sharing it; none below the third, nor before the first round. */
function medalColor(th: Theme, { row, isRanked }: Readonly<Standing>): string {
  return !isRanked || row.rank > PODIUM_PLACES ? 'transparent' : medalIn(th.colors.medalOnSurface, placeOfRank(row.rank));
}
