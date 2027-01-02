import React from 'react';
import { SKAT_KONTRAS } from '@/domain/rulesets/skat/skat';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { RowChoices } from '@/features/round-entry/components/RowChoices';
import { ValueStepper } from '@/features/round-entry/components/ValueStepper';
import type { SkatSheetView } from '@/features/round-entry/skat/hooks/useSkatSheetScreen';
import { useT } from '@/i18n';
import { Title } from '@/ui/typography/Title';

/** The deal, and what its bid and its end change. */
export type OutcomeCardProps = Pick<SkatSheetView, 'deal' | 'change' | 'stepBid' | 'offersKontra'>;

const OUTCOMES = ['won', 'lost'] as const;

/** What the declarer bid, whether the game was doubled, and whether it was won. */
export function OutcomeCard({ deal, change, stepBid, offersKontra }: Readonly<OutcomeCardProps>): React.JSX.Element {
  const tr = useT();
  return (
    <FormCard>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.skat.bid}
      </Title>
      <ValueStepper
        text={String(deal.bid)}
        downLabel={tr.skat.bidLower}
        upLabel={tr.skat.bidHigher}
        onDown={() => stepBid(-1)}
        onUp={() => stepBid(1)}
      />
      {offersKontra ? (
        <RowChoices
          label={tr.skat.kontra}
          choices={SKAT_KONTRAS.map((kontra) => ({ value: kontra, label: tr.skat.kontras[kontra] }))}
          value={deal.kontra}
          onChange={(kontra) => change({ kontra })}
        />
      ) : null}
      <RowChoices
        label={tr.skat.outcome}
        choices={OUTCOMES.map((outcome) => ({ value: outcome, label: tr.skat.outcomes[outcome] }))}
        value={outcomeOf(deal.won)}
        onChange={(outcome) => change({ won: outcome === 'won' })}
      />
    </FormCard>
  );
}

function outcomeOf(won: boolean | undefined): (typeof OUTCOMES)[number] | undefined {
  if (won === undefined) return undefined;

  return won ? 'won' : 'lost';
}
