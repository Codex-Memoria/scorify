import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { HeartsPool } from '@/features/round-entry/hearts/components/HeartsPool';
import { HeartsSeatCard } from '@/features/round-entry/hearts/components/HeartsSeatCard';
import { useHeartsSheetScreen } from '@/features/round-entry/hearts/hooks/useHeartsSheetScreen';
import { useT } from '@/i18n';
import { Column } from '@/ui/layout/Column';

/** Dame de pique deal sheet: the hearts each player took and who took the queen in, the penalties out. */
export default function HeartsSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useHeartsSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.hearts.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <HeartsPool left={sheet.left} status={sheet.poolStatus} colors={sheet.poolColors} />
      {/* One queen per deal: the queen buttons of all the cards are the options of one choice. */}
      <Column gap="lg" accessibilityRole="radiogroup" accessibilityLabel={tr.hearts.queen}>
        {sheet.seats.map((seat) => (
          <HeartsSeatCard
            key={seat.participant.id}
            seat={seat}
            onStep={(delta) => sheet.stepHearts(seat.participant.id, delta)}
            onQueen={() => sheet.takeQueen(seat.participant.id)}
            onJack={() => sheet.takeJack(seat.participant.id)}
          />
        ))}
      </Column>
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}
