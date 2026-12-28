import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { MeneLog } from '@/features/round-entry/mene/components/MeneLog';
import { MeneScoreboard } from '@/features/round-entry/mene/components/MeneScoreboard';
import { ScorerCard } from '@/features/round-entry/mene/components/ScorerCard';
import { useMeneSheetScreen } from '@/features/round-entry/mene/hooks/useMeneSheetScreen';
import { useT } from '@/i18n';
import { Body } from '@/ui/typography/Body';

/** The pétanque and palet sheet for two teams: which team scored a mène (one round) and how many points in, both scores out. */
export default function MeneSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useMeneSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.mene.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      {sheet.target === undefined ? null : (
        <Body size="body" tone="page" muted>
          {tr.mene.targetOf(sheet.target)}
        </Body>
      )}
      <MeneScoreboard teams={sheet.teams} target={sheet.target} />
      <ScorerCard sheet={sheet} />
      {sheet.undoLabel === undefined ? null : <MeneLog log={sheet.log} undoLabel={sheet.undoLabel} onUndo={sheet.undo} />}
    </DealSheet>
  );
}
