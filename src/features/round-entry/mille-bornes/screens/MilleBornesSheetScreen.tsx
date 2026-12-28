import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { SideCard } from '@/features/round-entry/mille-bornes/components/SideCard';
import { useMilleBornesSheetScreen } from '@/features/round-entry/mille-bornes/hooks/useMilleBornesSheetScreen';
import { useT } from '@/i18n';

/** 1000 Bornes hand sheet: the distance cards and safeties each side laid in, their scores out. */
export default function MilleBornesSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useMilleBornesSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.milleBornes.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      {sheet.sides.map((side) => {
        const sideId = side.participant.id;
        return (
          <SideCard
            key={sideId}
            side={side}
            finish={sheet.finish}
            onAdd={(distance) => sheet.addKm(sideId, distance)}
            onReset={() => sheet.resetKm(sideId)}
            onSafety={(card) => sheet.onTapSafety(sideId, card)}
          />
        );
      })}
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}
