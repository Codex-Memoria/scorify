import React from 'react';
import { RotateCcw } from 'lucide-react-native';
import type { FinishedGame } from '@/domain/game/types';
import type { RecentGame } from '@/features/home/hooks/useHomeScreen';
import { useT } from '@/i18n';
import { useParticipantName } from '@/hooks/useParticipantName';
import { formatList } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Body } from '@/ui/typography/Body';
import { IconButton } from '@/ui/buttons/IconButton';
import { Tappable } from '@/ui/buttons/Tappable';
import { gameStatus, idleStatus } from '@/utils/gameStatus';

/** The finished games to list, the section label above them, and what opening one does. */
export interface RecentGamesProps {
  readonly games: readonly RecentGame[];
  readonly label: string;
  /** The time each game is dated against. */
  readonly nowMs: number;
  readonly onOpen: (game: FinishedGame) => void;
  /** Sets up a rematch of the game. */
  readonly onReplay: (game: FinishedGame) => void;
}

interface RecentGameRowProps extends Pick<RecentGamesProps, 'nowMs' | 'onOpen' | 'onReplay'> {
  readonly recent: RecentGame;
  readonly last: boolean;
}

/** The last finished games; each opens its results, and its button a rematch. */
export function RecentGames({ games, label, nowMs, onOpen, onReplay }: Readonly<RecentGamesProps>): React.JSX.Element | null {
  const th = useTheme();
  if (games.length === 0) return null;
  return (
    <Column gap="md">
      <Body size="body" weight="heavy" color={th.colors.onBgMuted}>
        {label}
      </Body>
      <Card style={{ overflow: 'hidden' }}>
        {games.map((recent, i) => (
          <RecentGameRow key={recent.game.id} recent={recent} last={i === games.length - 1} nowMs={nowMs} onOpen={onOpen} onReplay={onReplay} />
        ))}
      </Card>
    </Column>
  );
}

function RecentGameRow({ recent, last, nowMs, onOpen, onReplay }: Readonly<RecentGameRowProps>): React.JSX.Element {
  const { game, winner } = recent;
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  const players = formatList(game.participants.map(name), tr.round.and);
  return (
    <Row align="center" gap="sm" style={[{ paddingRight: th.space.md }, rowDivider(th, last)]}>
      <Tappable
        onPress={() => onOpen(game)}
        accessibilityRole="button"
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: th.space.md, paddingVertical: th.space.md, paddingLeft: th.space.lg }}
      >
        {winner ? <ParticipantAvatar seat={winner} size={th.size.avatarMd} /> : null}
        <Column flex={1}>
          <Body size="lead" weight="bold">
            {game.name}
          </Body>
          <Body size="small" muted>
            {gameStatus(game, name, tr) ?? idleStatus(tr, game)}
          </Body>
          <Body size="small" muted>
            {tr.format.relativeDay(game.endedAt, nowMs)}
          </Body>
        </Column>
      </Tappable>
      <IconButton label={tr.home.replayA11y(game.name, players)} onPress={() => onReplay(game)} style={{ backgroundColor: th.colors.homeAction.bg }}>
        <RotateCcw size={th.size.iconLg} color={th.colors.homeAction.icon} strokeWidth={th.stroke.regular} />
      </IconButton>
    </Row>
  );
}
