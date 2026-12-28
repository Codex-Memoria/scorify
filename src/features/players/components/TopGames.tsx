import React from 'react';
import { View } from 'react-native';
import type { PlayerStats } from '@/domain/stats/stats';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** The games a player plays most, with their win rate in each. */
export interface TopGamesProps {
  readonly games: PlayerStats['topGames'];
}

interface TopGameRowProps {
  readonly game: PlayerStats['topGames'][number];
}

/** The win rate bar's thickness. */
const BAR_HEIGHT_PT = 6;

/** The player's most played games, each with its count and a bar of its win rate. */
export function TopGames({ games }: Readonly<TopGamesProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="md">
      <Label>{tr.profile.topGames}</Label>
      <Card style={{ padding: th.space.lg, gap: th.space.lg }}>
        {games.map((game) => (
          <TopGameRow key={game.gameKey} game={game} />
        ))}
      </Card>
    </Column>
  );
}

/** A game, its count and win rate beside its name, or under it at the larger text tiers where both do not fit one line (decision 0014). */
function TopGameRow({ game }: Readonly<TopGameRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const isStacked = useTextScale() !== 'regular';
  const name = (
    <Body weight="semi" style={{ flexShrink: 1 }}>
      {game.name}
    </Body>
  );
  const figures = (
    <Body size="small" muted>
      {`${tr.common.games(game.played)} · ${tr.format.percent(game.winRate)}`}
    </Body>
  );
  return (
    <View>
      {isStacked ? (
        <Column>
          {name}
          {figures}
        </Column>
      ) : (
        <Row justify="space-between" gap="md">
          {name}
          {figures}
        </Row>
      )}
      <View
        style={{ height: BAR_HEIGHT_PT, borderRadius: th.radius.pill, backgroundColor: th.colors.border, marginTop: th.space.sm }}
        accessible
        accessibilityLabel={tr.profile.winRateA11y(Math.round(game.winRate * 100))}
      >
        <View style={{ height: BAR_HEIGHT_PT, borderRadius: th.radius.pill, width: `${game.winRate * 100}%`, backgroundColor: th.colors.primary }} />
      </View>
    </View>
  );
}
