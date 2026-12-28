import React from 'react';
import { View } from 'react-native';
import { MAX_MISSES } from '@/domain/rulesets/molkky/molkky';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { MolkkyRow } from '@/features/round-entry/molkky/hooks/useMolkkySheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** Every player's line, in playing order. */
export interface MolkkyStandingsProps {
  readonly rows: readonly MolkkyRow[];
}

interface MissDotsProps {
  readonly misses: number;
}

interface StandingNameProps {
  readonly row: MolkkyRow;
}

interface StandingRowProps {
  readonly row: MolkkyRow;
  readonly isFirst: boolean;
}

/** A miss is a small dot; three of them sit beside the score without crowding it. */
const MISS_DOT_SIZE_PT = 8;
/** Holds a two-digit score at 22 pt, so the scores line up down the card. */
const SCORE_WIDTH_PT = 36;

/** The players' scores and misses, the thrower highlighted and the players out faded. */
export function MolkkyStandings({ rows }: Readonly<MolkkyStandingsProps>): React.JSX.Element {
  // Mapped rather than a FlatList: the seats scroll inside DealSheet's ScrollView, where a nested list would not virtualize.
  return (
    <Card style={{ overflow: 'hidden' }}>
      {rows.map((row, i) => (
        <StandingRow key={row.seat.id} row={row} isFirst={i === 0} />
      ))}
    </Card>
  );
}

function StandingRow({ row, isFirst }: Readonly<StandingRowProps>): React.JSX.Element {
  const th = useTheme();
  const isOut = row.standing === 'out';
  // Between a team's avatars and the misses, the largest text leaves a name a few letters' width (decision 0014).
  const isStacked = useTextScale() === 'largest';
  return (
    <Column
      gap="sm"
      paddingY="md"
      paddingX="lg"
      style={{
        borderTopWidth: isFirst ? 0 : 1,
        borderTopColor: th.colors.border,
        backgroundColor: row.standing === 'throwing' ? th.colors.primaryTint : undefined,
      }}
    >
      <Row align="center" gap="md">
        <SeatAvatars seat={row.seat} size={th.size.avatarSm} dim={isOut} />
        {isStacked ? null : <StandingName row={row} />}
        <Row align="center" gap="md" style={{ marginLeft: 'auto' }}>
          <MissDots misses={row.misses} />
          <Score size="titleLarge" bold color={isOut ? th.colors.textMuted : undefined} style={{ minWidth: SCORE_WIDTH_PT, textAlign: 'right' }}>
            {String(row.score)}
          </Score>
        </Row>
      </Row>
      {isStacked ? <StandingName row={row} /> : null}
    </Column>
  );
}

/** The player's name, whole, over where they stand; a player out reads in muted text, which keeps its contrast. */
function StandingName({ row }: Readonly<StandingNameProps>): React.JSX.Element {
  return (
    <Column style={{ flexShrink: 1 }}>
      <Body weight="bold" muted={row.standing === 'out'}>
        {row.name}
      </Body>
      <Body size="footnote" muted>
        {row.detail}
      </Body>
    </Column>
  );
}

function MissDots({ misses }: Readonly<MissDotsProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row gap="xs" accessible accessibilityLabel={tr.molkky.missesA11y(misses)}>
      {Array.from({ length: MAX_MISSES }, (_, k) => (
        <View
          key={k}
          style={{
            width: MISS_DOT_SIZE_PT,
            height: MISS_DOT_SIZE_PT,
            borderRadius: MISS_DOT_SIZE_PT / 2,
            backgroundColor: k < misses ? th.colors.danger : th.colors.border,
          }}
        />
      ))}
    </Row>
  );
}
