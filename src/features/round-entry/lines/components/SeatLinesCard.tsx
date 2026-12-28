import React from 'react';
import { SeatCardHeader } from '@/features/round-entry/components/SeatCardHeader';
import type { SeatEntry } from '@/features/round-entry/lines/components/LineBox';
import { SectionView } from '@/features/round-entry/lines/components/SectionView';
import { SheetTotal } from '@/features/round-entry/lines/components/SheetTotal';
import type { SheetSection } from '@/features/round-entry/lines/utils/sheetSections';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { useTextScale } from '@/ui/layout/useTextScale';

/** One seat, and the sections of its page. */
export interface SeatLinesCardProps {
  readonly entry: SeatEntry;
  readonly sections: readonly SheetSection[];
}

/** A seat's page of the sheet: who, its lines as the game's own pad arranges them, the total last. */
export function SeatLinesCard({ entry, sections }: Readonly<SeatLinesCardProps>): React.JSX.Element {
  const th = useTheme();
  const { seat } = entry;
  // The list above already names the seat, and the room goes to the lines.
  const isNamedAbove = useTextScale() === 'largest';
  return (
    <Card style={{ padding: th.space.lg, gap: th.space.lg }}>
      {isNamedAbove ? null : <SeatCardHeader seat={seat.participant} name={seat.name} />}
      {sections.map((section) => (
        <SectionView key={section.blocks[0]?.lines[0]?.line.id} entry={entry} section={section} />
      ))}
      <SheetTotal total={seat.standing?.total ?? null} seatName={isNamedAbove ? seat.name : undefined} />
    </Card>
  );
}
