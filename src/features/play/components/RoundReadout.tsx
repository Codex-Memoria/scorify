import React from 'react';
import { View } from 'react-native';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import type { ReadoutRow } from '@/features/play/utils/roundReadout';
import { scoreInk } from '@/features/play/utils/scoreInk';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';
import type { Rules } from '@/domain/game/types';
import type { RoundWording } from '@/utils/roundWording';
import { roundWordingOf } from '@/utils/roundWording';

/** The round read out, by its number, and its seats ranked as they stood after it (roundReadout). */
export interface RoundReadoutProps {
  /** The game's rules, which say how its rounds are named. */
  readonly rules: Readonly<Pick<Rules, 'calculator'>>;
  readonly round: number;
  readonly rows: readonly ReadoutRow[];
}

interface ReadoutLineProps {
  readonly words: RoundWording;
  readonly round: number;
  readonly row: ReadoutRow;
  readonly last: boolean;
}

/** A score column: wide enough for a five-digit total in the `callout` mono face. */
const SCORE_COLUMN_WIDTH_PT = 72;

/** The chosen round under the chart: each seat, what it scored in that round and its total then, leaders in bold. */
export function RoundReadout({ rules, round, rows }: Readonly<RoundReadoutProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const words = roundWordingOf(tr, rules);
  return (
    // Each line says its round to screen readers; the header row only repeats it, so they skip it.
    <View style={{ paddingHorizontal: th.space.lg }}>
      <Row
        align="center"
        gap="md"
        paddingY="sm"
        style={rowDivider(th, false)}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Label color={th.colors.textMuted} style={{ flex: 1 }}>
          {tr.chart.players}
        </Label>
        <Label color={th.colors.textMuted} numberOfLines={1} adjustsFontSizeToFit style={{ width: SCORE_COLUMN_WIDTH_PT, textAlign: 'right' }}>
          {words.title(round)}
        </Label>
        <Label color={th.colors.textMuted} numberOfLines={1} adjustsFontSizeToFit style={{ width: SCORE_COLUMN_WIDTH_PT, textAlign: 'right' }}>
          {tr.chart.total}
        </Label>
      </Row>
      {rows.map((row, i) => (
        <ReadoutLine key={row.participant.id} words={words} round={round} row={row} last={i === rows.length - 1} />
      ))}
    </View>
  );
}

/** One seat of the readout, read as a single sentence; negative scores in red, as on the table. */
function ReadoutLine({ words, round, row, last }: Readonly<ReadoutLineProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  const lead = row.rank === 1;
  // Two score columns leave « Camille » no room beside them at the largest text: its scores go under it (decision 0014).
  const isStacked = useTextScale() === 'largest';
  return (
    <Row
      wrap={isStacked}
      align="center"
      justify="flex-end"
      gap="md"
      paddingY="sm"
      style={rowDivider(th, last)}
      accessible
      accessibilityLabel={words.rowA11y(name(row.participant), round, tr.format.score(row.roundScore), tr.format.score(row.total))}
    >
      <Row align="center" gap="md" style={isStacked ? { width: '100%' } : { flex: 1 }}>
        <ParticipantAvatar seat={row.participant} size={th.size.avatarSm} />
        <Body weight={lead ? 'bold' : 'regular'} numberOfLines={isStacked ? undefined : 1} style={{ flex: 1 }}>
          {name(row.participant)}
        </Body>
      </Row>
      <Score
        value={row.roundScore}
        size="callout"
        color={scoreInk(th, row.roundScore)}
        style={{ width: SCORE_COLUMN_WIDTH_PT, textAlign: 'right' }}
      />
      <Score
        value={row.total}
        size="callout"
        bold={lead}
        color={scoreInk(th, row.total)}
        style={{ width: SCORE_COLUMN_WIDTH_PT, textAlign: 'right' }}
      />
    </Row>
  );
}
