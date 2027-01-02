import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { DeclarerCard } from '@/features/round-entry/skat/components/DeclarerCard';
import { OutcomeCard } from '@/features/round-entry/skat/components/OutcomeCard';
import { SkatGameCard } from '@/features/round-entry/skat/components/SkatGameCard';
import { useSkatSheetScreen } from '@/features/round-entry/skat/hooks/useSkatSheetScreen';
import { useT } from '@/i18n';

/** Skat deal sheet: who played alone, the game, the bid and how it ended in; the declarer's score out. */
export default function SkatSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useSkatSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;
  const { deal, change } = sheet;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.belote.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <DeclarerCard players={sheet.players} sitsOut={sheet.sitsOut} deal={deal} change={change} />
      <SkatGameCard deal={deal} change={change} stepMatadors={sheet.stepMatadors} />
      <OutcomeCard deal={deal} change={change} stepBid={sheet.stepBid} offersKontra={sheet.offersKontra} />
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}
