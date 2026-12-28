import React from 'react';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { DartsRow } from '@/features/round-entry/darts/utils/dartsStandings';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** Every player's line, in playing order. */
export interface DartsStandingsProps {
  readonly rows: readonly DartsRow[];
}

interface StandingRowProps {
  readonly row: DartsRow;
  readonly isFirst: boolean;
}

interface RemainingProps {
  readonly row: DartsRow;
}

/** What each player has left and scored last, the thrower highlighted with what the visit would leave. */
export function DartsStandings({ rows }: Readonly<DartsStandingsProps>): React.JSX.Element {
  // Mapped rather than a FlatList: the seats scroll inside DealSheet's ScrollView, where a nested list would not virtualize.
  return (
    <Card style={{ overflow: 'hidden' }}>
      {rows.map((row, i) => (
        <StandingRow key={row.seat.id} row={row} isFirst={i === 0} />
      ))}
    </Card>
  );
}

/** One player, read as one line: « Camille, reste 501, Au lancer, 441 après cette volée », or what they scored last. */
function StandingRow({ row, isFirst }: Readonly<StandingRowProps>): React.JSX.Element {
  const th = useTheme();
  // With large text, « 501 → 441 » beside the name would leave it a few letters' width: it goes under.
  const scoreUnder = useTextScale() !== 'regular';
  return (
    <Row
      accessible
      accessibilityLabel={row.a11y}
      align="center"
      gap="md"
      paddingY="sm"
      paddingX="lg"
      style={{
        borderTopWidth: isFirst ? 0 : 1,
        borderTopColor: th.colors.border,
        backgroundColor: row.isThrowing ? th.colors.primaryTint : undefined,
      }}
    >
      <SeatAvatars seat={row.seat} size={th.size.avatarSm} />
      <Column flex={1}>
        <Body weight="bold">{row.name}</Body>
        {row.detail ? (
          <Body size="footnote" weight={row.isDetailStrong ? 'bold' : 'regular'}>
            {row.detail}
          </Body>
        ) : null}
        {scoreUnder ? <Remaining row={row} /> : null}
      </Column>
      {scoreUnder ? null : <Remaining row={row} />}
    </Row>
  );
}

/** « 97 → 81 » while the thrower's darts take points off, the score before struck through; else what is left. */
function Remaining({ row }: Readonly<RemainingProps>): React.JSX.Element {
  const th = useTheme();
  if (row.after === undefined) return <Score size="titleMedium" value={row.remaining} />;
  return (
    <Row align="baseline" gap="xs">
      <Score size="body" value={row.remaining} color={th.colors.textMuted} style={{ textDecorationLine: 'line-through' }} />
      <Body muted>→</Body>
      <Score size="titleMedium" bold value={row.after} />
    </Row>
  );
}
