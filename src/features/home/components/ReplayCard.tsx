import React from 'react';
import { View } from 'react-native';
import { RotateCcw } from 'lucide-react-native';
import type { FinishedGame } from '@/domain/game/types';
import { useT } from '@/i18n';
import { useParticipantName } from '@/hooks/useParticipantName';
import { formatList } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Title } from '@/ui/typography/Title';

/** The last game played, and how to start it again. */
export interface ReplayCardProps {
  readonly game: FinishedGame;
  readonly onReplay: (game: FinishedGame) => void;
}

/** The last game played, offered again with the same players and rules. */
export function ReplayCard({ game, onReplay }: Readonly<ReplayCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  const players = formatList(game.participants.map(name), tr.round.and);
  return (
    <Card onPress={() => onReplay(game)} accessibilityRole="button" accessibilityLabel={tr.home.replayA11y(game.name, players)}>
      <Row align="center" gap="lg" padding="lg">
        <View
          style={{
            width: th.size.touch,
            height: th.size.touch,
            borderRadius: th.radius.controlLarge,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: th.colors.replayBadge.bg,
          }}
        >
          <RotateCcw size={th.size.iconLg} color={th.colors.replayBadge.fg} strokeWidth={th.stroke.regular} />
        </View>
        <Column flex={1}>
          <Label color={th.colors.textMuted}>{tr.home.replay}</Label>
          <Title size="lead" leading="open" style={{ marginTop: th.space.xxs }}>
            {game.name}
          </Title>
          <Body size="small" muted>
            {players}
          </Body>
        </Column>
      </Row>
    </Card>
  );
}
