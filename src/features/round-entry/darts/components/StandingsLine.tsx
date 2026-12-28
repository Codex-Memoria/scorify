import React from 'react';
import type { DartsRow } from '@/features/round-entry/darts/utils/dartsStandings';
import { useT } from '@/i18n';
import { Body } from '@/ui/typography/Body';

/** Every player's line, in playing order. */
export interface StandingsLineProps {
  readonly rows: readonly DartsRow[];
}

/** « Julien 501 · Léa 217 (60) »: what each player has left and scored last, in one line on the page above the board, which needs the room. */
export function StandingsLine({ rows }: Readonly<StandingsLineProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Body size="small" tone="page" accessibilityLabel={tr.darts.standingsA11y(rows.map((row) => row.lineA11y))}>
      {rows.map((row) => row.line).join(' · ')}
    </Body>
  );
}
