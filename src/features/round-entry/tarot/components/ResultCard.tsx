import React from 'react';
import type { TarotResultView } from '@/features/round-entry/tarot/utils/tarotSheet';
import { useTheme } from '@/theme/ThemeProvider';
import type { PlayerColor, Theme } from '@/theme/theme.types';
import { Card } from '@/ui/layout/Card';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { ResultRow } from './ResultRow';

/** The deal's outcome the sheet's hook derives. */
export interface ResultCardProps {
  readonly result: TarotResultView;
}

/** The deal's outcome on a band in its colours, then each player's score and total. */
export function ResultCard({ result }: Readonly<ResultCardProps>): React.JSX.Element {
  const th = useTheme();
  const look = lookOf(th, result);
  return (
    <Card style={{ overflow: 'hidden' }}>
      {/* Wraps so the note drops under the title when they do not fit, and neither is squeezed to a column of letters. */}
      <Row wrap align="center" justify="space-between" columnGap="md" rowGap="xs" paddingY="md" paddingX="lg" style={{ backgroundColor: look.bg }}>
        <Title size="titleMedium" color={look.fg} style={{ flexShrink: 1 }}>
          {result.title}
        </Title>
        <Body size="small" weight="bold" color={look.fg} style={{ flexShrink: 1 }}>
          {result.note}
        </Body>
      </Row>
      {result.rows.map((row, i) => (
        <ResultRow key={row.seat.id} seat={row.seat} name={row.name} role={row.role} before={row.before} delta={row.delta} first={i === 0} />
      ))}
    </Card>
  );
}

/** Neutral until the deal is scored, then the gain or loss colours. */
function lookOf(th: Theme, result: Readonly<TarotResultView>): Pick<PlayerColor, 'bg' | 'fg'> {
  if (!result.scored) return { bg: th.colors.surfaceAlt, fg: th.colors.text };
  return result.made ? th.colors.gain : th.colors.loss;
}
