import React from 'react';
import { View } from 'react-native';
import { isFinishOrder } from '@/domain/game/counting';
import type { Game } from '@/domain/game/types';
import { firstRoundStatus } from '@/features/home/utils/firstRoundStatus';
import { useT } from '@/i18n';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useTourTarget } from '@/hooks/useTourTarget';
import { useTheme } from '@/theme/ThemeProvider';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { Tappable } from '@/ui/buttons/Tappable';
import { gameStatus } from '@/utils/gameStatus';
import { roundWordingOf } from '@/utils/roundWording';

/** The game in progress shown on the home screen. */
export interface RunningGameCardProps {
  readonly game: Game;
  readonly onOpen: () => void;
}

interface RoundBadgeProps {
  /** « T3 »: the rounds played, as the game marks them. */
  readonly tick: string;
}

/**
 * The game in progress on the home screen, as a bold tile like the start tiles: its round, name and leader; opens
 * the game. No badge before the first round, nor for a finish order, which has no round to count.
 */
export function RunningGameCard({ game, onOpen }: Readonly<RunningGameCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  const tourTarget = useTourTarget('home.running');
  const hasRoundBadge = game.rounds.length > 0 && !isFinishOrder(game.rulesSnapshot);
  return (
    <Tappable
      {...tourTarget}
      onPress={onOpen}
      accessibilityRole="button"
      style={{
        borderRadius: th.radius.cardLarge,
        overflow: 'hidden',
        boxShadow: th.shadow.raised,
        backgroundColor: th.colors.runningCard.bg,
      }}
    >
      <Row align="center" gap="lg" padding="lg">
        {hasRoundBadge ? <RoundBadge tick={roundWordingOf(tr, game.rulesSnapshot).tick(game.rounds.length)} /> : null}
        <Column flex={1}>
          <Title size="small" bold color={th.colors.runningLabel} style={{ textTransform: 'uppercase' }}>
            {tr.home.running}
          </Title>
          <Title size="titleMedium" color={th.colors.runningCard.fg} leading="normal">
            {game.name}
          </Title>
          <Body size="body" color={th.colors.runningLine}>
            {gameStatus(game, name, tr) ?? firstRoundStatus(tr, game)}
          </Body>
        </Column>
      </Row>
    </Tappable>
  );
}

/** The number of rounds played, « T1 » after one round, « T2 » after two, in a badge. */
function RoundBadge({ tick }: Readonly<RoundBadgeProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View
      style={{
        width: th.size.control,
        height: th.size.control,
        borderRadius: th.radius.controlLarge,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: th.colors.runningBadge.bg,
      }}
    >
      <Title size="titleMedium" color={th.colors.runningBadge.fg} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {tick}
      </Title>
    </View>
  );
}
