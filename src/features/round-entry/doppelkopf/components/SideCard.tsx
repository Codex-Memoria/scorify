import React from 'react';
import type { DoppelkopfAnnounced, DoppelkopfSide } from '@/domain/rulesets/doppelkopf/doppelkopf';
import { DOPPELKOPF_ANNOUNCED } from '@/domain/rulesets/doppelkopf/doppelkopf';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { RowChoices } from '@/features/round-entry/components/RowChoices';
import { ValueStepper } from '@/features/round-entry/components/ValueStepper';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** A side, what it announced, its extras when the deal counts them, and what changing them does. */
export interface SideCardProps {
  readonly side: DoppelkopfSide;
  readonly announced: DoppelkopfAnnounced;
  readonly onAnnounce: (announced: DoppelkopfAnnounced) => void;
  readonly extras: number | undefined;
  readonly onStepExtra: (delta: 1 | -1) => void;
}

/** Six announcements on one row cut « Schwarz ». */
const ANNOUNCED_PER_ROW = 3;

/** What a side announced and the extras it won. */
export function SideCard({ side, announced, onAnnounce, extras, onStepExtra }: Readonly<SideCardProps>): React.JSX.Element {
  const tr = useT();
  const name = tr.doppelkopf.sides[side];
  return (
    <FormCard>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.doppelkopf.announcedBy(name)}
      </Title>
      <RowChoices
        label={tr.doppelkopf.announcedBy(name)}
        choices={DOPPELKOPF_ANNOUNCED.map((value) => ({ value, label: announcedLabel(tr, value, name) }))}
        value={announced}
        onChange={onAnnounce}
        perRow={ANNOUNCED_PER_ROW}
      />
      {extras === undefined ? null : (
        <>
          <Title size="titleMedium" accessibilityRole="header">
            {tr.doppelkopf.extrasOf(name)}
          </Title>
          <Body size="footnote" muted>
            {tr.doppelkopf.extrasHint}
          </Body>
          <ValueStepper
            text={String(extras)}
            downLabel={tr.doppelkopf.extraLess(name)}
            upLabel={tr.doppelkopf.extraMore(name)}
            onDown={() => onStepExtra(-1)}
            onUp={() => onStepExtra(1)}
          />
        </>
      )}
    </FormCard>
  );
}

/** A side announces itself by its name. */
function announcedLabel(tr: Dict, announced: DoppelkopfAnnounced, side: string): string {
  return announced === 'side' ? side : tr.doppelkopf.announcements[announced];
}
