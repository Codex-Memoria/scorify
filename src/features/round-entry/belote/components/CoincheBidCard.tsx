import React from 'react';
import type { Coinche, Trump } from '@/domain/rulesets/belote/belote';
import { COINCHE_MULTIPLIER, COINCHE_TRUMPS } from '@/domain/rulesets/belote/belote';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { ValueStepper } from '@/features/round-entry/components/ValueStepper';
import type { CoincheBidView } from '@/features/round-entry/belote/hooks/useBeloteSheetScreen';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { Segmented } from '@/ui/forms/Segmented';
import { Title } from '@/ui/typography/Title';
import { TrumpPicker } from './TrumpPicker';

/** The bid the sheet's hook derives, and the trump it is made in. */
export interface CoincheBidCardProps {
  readonly bid: CoincheBidView;
  readonly trump: Trump | undefined;
  readonly onTrump: (trump: Trump) => void;
}

const COINCHES: readonly Coinche[] = ['none', 'coinche', 'surcoinche'];

/** A Coinche contract: who bids what in which trump, and whether it was coinched or surcoinched. */
export function CoincheBidCard({ bid, trump, onTrump }: Readonly<CoincheBidCardProps>): React.JSX.Element {
  const tr = useT();
  return (
    <FormCard>
      <Title size="titleMedium" accessibilityRole="header">
        {bid.title}
      </Title>
      <ValueStepper text={bid.text} downLabel={tr.belote.contractDown} upLabel={tr.belote.contractUp} onDown={bid.down} onUp={bid.up} />
      <TrumpPicker trumps={COINCHE_TRUMPS} value={trump} onChange={onTrump} />
      <Segmented<Coinche>
        label={tr.belote.coinche}
        options={COINCHES.map((c) => ({ value: c, label: coincheLabel(tr, c) }))}
        value={bid.coinche}
        onChange={bid.setCoinche}
      />
    </FormCard>
  );
}

/** « ×1 », « ×2 Coinchée », « ×4 Surcoinchée ». */
function coincheLabel(tr: Dict, coinche: Coinche): string {
  if (coinche === 'none') return '×1';
  return `×${COINCHE_MULTIPLIER[coinche]} ${coinche === 'coinche' ? tr.belote.coinched : tr.belote.surcoinched}`;
}
