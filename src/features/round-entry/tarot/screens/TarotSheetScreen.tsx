import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { ContractPicker } from '@/features/round-entry/tarot/components/ContractPicker';
import { LineupCard } from '@/features/round-entry/tarot/components/LineupCard';
import { PrimesCard } from '@/features/round-entry/tarot/components/PrimesCard';
import { ResultCard } from '@/features/round-entry/tarot/components/ResultCard';
import { TricksCard } from '@/features/round-entry/tarot/components/TricksCard';
import { useTarotSheetScreen } from '@/features/round-entry/tarot/hooks/useTarotSheetScreen';
import { useT } from '@/i18n';
import { Title } from '@/ui/typography/Title';

/** Tarot deal sheet: who plays with whom, the contract, the attack's tricks and the bonuses in; each player's score out. */
export default function TarotSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useTarotSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.tarot.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <LineupCard lineup={sheet.lineup} />
      <FormCard>
        <Title size="titleMedium" accessibilityRole="header">
          {tr.tarot.contract}
        </Title>
        <ContractPicker value={sheet.contract} onChange={sheet.setContract} />
      </FormCard>
      <TricksCard tricks={sheet.tricks} />
      <PrimesCard primes={sheet.primes} />
      <ResultCard result={sheet.result} />
    </DealSheet>
  );
}
