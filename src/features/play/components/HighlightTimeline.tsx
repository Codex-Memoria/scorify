import React from 'react';
import type { RoundHighlightId } from '@/domain/awards/roundHighlights';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { TimelineEntry } from '@/features/play/utils/roundHighlightText';
import { RoundHighlightIcon } from './RoundHighlightIcon';
import { Body } from '@/ui/typography/Body';
import { Column } from '@/ui/layout/Column';
import { Label } from '@/ui/typography/Label';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { Tappable } from '@/ui/buttons/Tappable';
import { withAlpha } from '@/theme/color';
import type { Rules } from '@/domain/game/types';
import { roundWordingOf } from '@/utils/roundWording';

/** The highlights of a finished game, round by round. */
export interface HighlightTimelineProps {
  /** The game's rules, which say how its rounds are named. */
  readonly rules: Readonly<Pick<Rules, 'calculator'>>;
  readonly rows: readonly TimelineEntry[];
  /** The round marked on the chart, 0-based. */
  readonly selected: number | undefined;
  /** Marks a highlight's round on the chart. */
  readonly onSelect: (round: number) => void;
}

interface TimelineRowProps {
  readonly id: RoundHighlightId;
  /** « Tour 3 »: the round as the game names it. */
  readonly label: string;
  readonly text: string;
  readonly first: boolean;
  readonly selected: boolean;
  readonly onPress: () => void;
}

/** Aligns labels up to « Rodada 100 » (70 pt in the 12 pt mono face); grows with larger system text rather than cutting the number. */
const ROUND_LABEL_MIN_WIDTH_PT = 76;

/** A marked row's wash over the stage panel. */
const SELECTED_ROW_ALPHA = 0.12;

/** The most telling highlight of each round, round by round, on the end screen's dark stage. */
export function HighlightTimeline({ rules, rows, selected, onSelect }: Readonly<HighlightTimelineProps>): React.JSX.Element | null {
  const th = useTheme();
  const tr = useT();
  if (rows.length === 0) return null;
  const words = roundWordingOf(tr, rules);

  return (
    <Column gap="md">
      <Label color={th.colors.stage.muted}>{tr.end.timeline}</Label>
      <Column paddingY="sm" style={{ borderRadius: th.radius.card, backgroundColor: th.colors.stage.panel }}>
        {rows.map((h, i) => (
          <TimelineRow
            key={h.round}
            id={h.id}
            label={words.title(h.round + 1)}
            text={h.text}
            first={i === 0}
            selected={h.round === selected}
            onPress={() => onSelect(h.round)}
          />
        ))}
      </Column>
    </Column>
  );
}

function TimelineRow({ id, label, text, first, selected, onPress }: Readonly<TimelineRowProps>): React.JSX.Element {
  const th = useTheme();
  const { text: onDark, muted, highlight, divider } = th.colors.stage;
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{
        borderTopWidth: first ? 0 : 1,
        borderTopColor: divider,
        backgroundColor: selected ? withAlpha(onDark, SELECTED_ROW_ALPHA) : undefined,
      }}
    >
      <Row align="center" gap="md" paddingY="sm" paddingX="lg">
        <Score size="footnote" bold color={muted} style={{ minWidth: ROUND_LABEL_MIN_WIDTH_PT }}>
          {label}
        </Score>
        <RoundHighlightIcon id={id} color={highlight} />
        <Body size="small" color={onDark} style={{ flex: 1 }}>
          {text}
        </Body>
      </Row>
    </Tappable>
  );
}
