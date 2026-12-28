import React from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { RankingEntry } from '@/domain/game/scoring';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';
import type { PodiumEntry } from '@/features/play/utils/podiumPlaces';

/** The places after the podium, fourth first, each with its gap to the first place. */
export interface PodiumRestListProps {
  readonly entries: readonly PodiumEntry[];
}

interface RestRowProps {
  readonly row: RankingEntry;
  readonly gap: string | undefined;
  readonly index: number;
}

/** The list fades in 500 ms after the podium appears, while the winner's step, the last to rise, is still rising. */
const REST_ENTER_DELAY_MS = 500;
/** The room of the rank number before the name. */
const RANK_WIDTH_PT = 20;

/** The places after the podium, in a card under it. */
export function PodiumRestList({ entries }: Readonly<PodiumRestListProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Animated.View
      entering={FadeInDown.delay(REST_ENTER_DELAY_MS)}
      style={{
        marginTop: th.space.lg,
        marginHorizontal: th.space.xl,
        borderRadius: th.radius.card,
        overflow: 'hidden',
        backgroundColor: th.colors.podiumRest.bg,
      }}
    >
      {entries.map(({ row, gap }, i) => (
        <RestRow key={row.participant.id} row={row} gap={gap} index={i} />
      ))}
    </Animated.View>
  );
}

/** A place after the podium: its rank, the seat's name, its total and its gap to the first place. */
function RestRow({ row, gap, index }: Readonly<RestRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  const ink = th.colors.podiumRest;
  return (
    <Row align="center" gap="md" paddingY="md" paddingX="lg" style={{ borderTopWidth: index === 0 ? 0 : 1, borderTopColor: ink.divider }}>
      <Title size="title" color={ink.rank} style={{ width: RANK_WIDTH_PT }}>
        {row.rank}
      </Title>
      <Body size="body" weight="bold" color={ink.fg} numberOfLines={1} style={{ flex: 1 }}>
        {name(row.participant)}
        {row.participant.guestName ? (
          <Body size="small" color={ink.muted}>
            {' '}
            · {tr.common.guest}
          </Body>
        ) : null}
      </Body>
      <Column align="flex-end">
        <Score value={row.total} size="body" bold color={ink.fg} />
        {gap ? (
          <Body size="footnote" color={ink.muted}>
            {gap}
          </Body>
        ) : null}
      </Column>
    </Row>
  );
}
