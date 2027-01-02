import React from 'react';
import { View } from 'react-native';
import { LineIcon } from '@/features/round-entry/lines/components/LineIcon';
import { linePiece } from '@/features/round-entry/lines/utils/linePieces';
import type { ReminderRow, ReminderRowFact } from '@/features/round-entry/utils/scoringReminder';
import { scaleFacts } from '@/features/round-entry/utils/scoringReminder';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** The rows to show, one per line of the sheet and side of the board. */
export interface ScoringReminderProps {
  readonly rows: readonly ReminderRow[];
  /** The game they are from, which its pieces come with. */
  readonly catalogId: string;
}

/** The least width of a scale's step, which keeps two digits apart from the next. */
const STEP_WIDTH_PT = 24;

/** The steps a scale lays side by side, which leaves its unit readable on a narrow phone. */
const STEPS_PER_ROW = 6;

/** What each line of the sheet is worth, in figures. */
export function ScoringReminder({ rows, catalogId }: Readonly<ScoringReminderProps>): React.JSX.Element {
  return (
    <Column gap="md">
      {rows.map((row) => (
        <ReminderLine key={row.key} row={row} catalogId={catalogId} />
      ))}
    </Column>
  );
}

function ReminderLine({ row, catalogId }: Readonly<{ row: ReminderRow; catalogId: string }>): React.JSX.Element {
  const tr = useT();
  // The steps of a scale only fit side by side below the largest text.
  const isLargest = useTextScale() === 'largest';
  const steps = scaleFacts(row);
  const said = [...steps, ...row.facts].map(({ when, points }) => tr.common.labelled(when, points));
  const facts = isLargest ? [...steps, ...row.facts] : row.facts;
  const notes = [...(row.subtracts ? [tr.finalScore.subtracted] : []), ...(row.note ? [row.note] : [])];
  const icons = row.lines.map((line) => <LineIcon key={line} piece={linePiece(line, catalogId)} />);
  const isGroup = icons.length > 1;
  // Several pictograms, or one under the largest text, would take the words' column.
  const isIconAside = !isGroup && !isLargest;
  return (
    <View accessible accessibilityLabel={[row.name, ...said, ...notes].join('. ')}>
      <Row gap="md">
        {isIconAside ? icons : null}
        <Column gap="xxs" style={{ flex: 1 }}>
          {isGroup ? <Row gap="sm">{icons}</Row> : null}
          <Row align="center" gap="sm">
            {isLargest && !isGroup ? icons : null}
            <Body weight="bold" style={{ flexShrink: 1 }}>
              {row.name}
            </Body>
          </Row>
          {row.scale && !isLargest ? <ScaleSteps scale={row.scale} /> : null}
          {facts.map((fact) => (
            <FactLine key={fact.when} fact={fact} />
          ))}
          {notes.map((note) => (
            <Body key={note} size="small" muted>
              {note}
            </Body>
          ))}
        </Column>
      </Row>
    </View>
  );
}

function ScaleSteps({ scale }: Readonly<{ scale: NonNullable<ReminderRow['scale']> }>): React.JSX.Element {
  const rowCount = Math.ceil(scale.steps.length / STEPS_PER_ROW);
  return (
    <>
      {Array.from({ length: rowCount }, (_, i) => (
        <Row key={i} gap="xs" align="flex-start">
          <Body size="small" muted style={{ flex: 1 }}>
            {i === 0 ? scale.unit : null}
          </Body>
          {scale.steps.slice(i * STEPS_PER_ROW, (i + 1) * STEPS_PER_ROW).map(({ when, points }) => (
            <View key={when} style={{ minWidth: STEP_WIDTH_PT, alignItems: 'center' }}>
              <Body size="small" muted>
                {when}
              </Body>
              <Score bold>{points}</Score>
            </View>
          ))}
        </Row>
      ))}
    </>
  );
}

function FactLine({ fact }: Readonly<{ fact: ReminderRowFact }>): React.JSX.Element {
  const th = useTheme();
  return (
    <Row gap="md" justify="space-between">
      <Body size="small" muted style={{ flex: 1 }}>
        {fact.when}
      </Body>
      <Score bold style={{ minWidth: STEP_WIDTH_PT, textAlign: 'center', marginLeft: th.space.xs }}>
        {fact.points}
      </Score>
    </Row>
  );
}
