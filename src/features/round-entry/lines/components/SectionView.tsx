import React from 'react';
import type { SeatEntry } from '@/features/round-entry/lines/components/LineBox';
import { LineZone } from '@/features/round-entry/lines/components/LineZone';
import { SheetSubtotal } from '@/features/round-entry/lines/components/SheetSubtotal';
import { TickZone } from '@/features/round-entry/lines/components/TickZone';
import { useZoneMetrics } from '@/features/round-entry/lines/hooks/useZoneMetrics';
import { fixedPointsOf } from '@/features/round-entry/lines/utils/fixedPoints';
import type { SheetBlock, SheetSection } from '@/features/round-entry/lines/utils/sheetSections';
import { BESIDE_BOX_WIDTH_PT } from '@/features/round-entry/lines/utils/zoneBoxes';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';

/** One seat, and a section of its page. */
export interface SectionViewProps {
  readonly entry: SeatEntry;
  readonly section: SheetSection;
}

interface SplitBlocksProps {
  readonly entry: SeatEntry;
  readonly blocks: readonly SheetBlock[];
}

interface StackedBlockProps {
  readonly entry: SeatEntry;
  readonly block: SheetBlock;
}

interface BlockLinesProps {
  readonly entry: SeatEntry;
  readonly lines: SheetBlock['lines'];
  readonly isNarrow: boolean;
}

/** A section's blocks, side by side unless the text is too large, and its subtotal. */
export function SectionView({ entry, section }: Readonly<SectionViewProps>): React.JSX.Element {
  const { isStacked } = useZoneMetrics();
  const { title, boxHeadings, blocks, subtotal } = section;
  const isSplit = blocks.length > 1 && !isStacked;
  return (
    <Column gap="sm">
      {title === undefined ? null : (
        <Body size="body" weight="bold" accessibilityRole="header">
          {title}
        </Body>
      )}
      {boxHeadings ? <BoxHeadings headings={boxHeadings} /> : null}
      {isSplit ? (
        <SplitBlocks entry={entry} blocks={blocks} />
      ) : (
        blocks.map((block) => <StackedBlock key={block.lines[0]?.line.id} entry={entry} block={block} />)
      )}
      {subtotal ? <SheetSubtotal block={subtotal.name} total={subtotal.total} isUnderBoxes={blocks.length === 1 && !isStacked} /> : null}
    </Column>
  );
}

/** Blocks side by side, their subtotals in a row of their own so that the rules stay level when one name takes two lines. */
function SplitBlocks({ entry, blocks }: Readonly<SplitBlocksProps>): React.JSX.Element {
  return (
    <>
      <Row gap="md">
        {blocks.map((block) => (
          <Column key={block.lines[0]?.line.id} gap="sm" flex={1}>
            <BlockLines entry={entry} lines={block.lines} isNarrow />
          </Column>
        ))}
      </Row>
      <Row gap="md" align="flex-start">
        {blocks.map(({ lines, subtotal }) => (
          <Column key={lines[0]?.line.id} flex={1}>
            {subtotal ? <SheetSubtotal block={subtotal.name} total={subtotal.total} isUnderBoxes={false} /> : null}
          </Column>
        ))}
      </Row>
    </>
  );
}

function StackedBlock({ entry, block }: Readonly<StackedBlockProps>): React.JSX.Element {
  return (
    <Column gap="sm">
      <BlockLines entry={entry} lines={block.lines} isNarrow={false} />
      {block.subtotal ? <SheetSubtotal block={block.subtotal.name} total={block.subtotal.total} isUnderBoxes={false} /> : null}
    </Column>
  );
}

function BlockLines({ entry, lines, isNarrow }: Readonly<BlockLinesProps>): React.JSX.Element[] {
  return lines.map((line) => {
    const points = fixedPointsOf(line.line);
    const [box] = line.boxes;
    return points !== undefined && box ? (
      <TickZone key={line.line.id} entry={entry} line={line} box={box} points={points} />
    ) : (
      <LineZone key={line.line.id} entry={entry} line={line} isNarrow={isNarrow} />
    );
  });
}

/** What each column of boxes holds; a screen reader hears it in each box's own name. */
function BoxHeadings({ headings }: Readonly<{ headings: readonly string[] }>): React.JSX.Element {
  const { isStacked } = useZoneMetrics();
  return (
    <Row aria-hidden justify="flex-end" gap="sm" paddingX="xs">
      {headings.map((heading) => (
        <Body key={heading} size="small" style={{ textAlign: 'center', ...(isStacked ? { flex: 1 } : { width: BESIDE_BOX_WIDTH_PT }) }}>
          {heading}
        </Body>
      ))}
    </Row>
  );
}
