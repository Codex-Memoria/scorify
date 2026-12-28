import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { FinalSeatCard } from '@/features/round-entry/components/FinalSeatCard';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { useFinalScoreSheetScreen } from '@/features/round-entry/hooks/useFinalScoreSheetScreen';
import { LineSheet } from '@/features/round-entry/lines/components/LineSheet';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useT } from '@/i18n';
import { Body } from '@/ui/typography/Body';

/**
 * End of a game scored once (7 Wonders, Wingspan…): line by line where the game has lines, else everyone's total in,
 * the ranking and the game's single round out.
 */
export default function FinalScoreSheetScreen(): React.JSX.Element {
  const { game } = useRouteGame();

  return game?.rulesSnapshot.sheetLines?.length ? <LineSheet game={game} /> : <TotalSheet />;
}

/** The sheet of a game without lines: one total per seat. */
function TotalSheet(): React.JSX.Element {
  const tr = useT();
  const sheet = useFinalScoreSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      freeEntryLabel={tr.finalScore.freeEntry}
      title={tr.finalScore.title}
      validateLabel={tr.finalScore.validate}
      canValidate={sheet.ready}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <Body size="body" tone="page" muted>
        {tr.finalScore.hint}
      </Body>
      {sheet.seats.map((seat) => (
        <FinalSeatCard
          key={seat.participant.id}
          seat={seat}
          step={sheet.step}
          quickButtons={sheet.quickButtons}
          allowNegative={sheet.allowNegative}
          onType={(text) => sheet.type(seat.participant.id, text)}
          onAdd={(delta) => sheet.add(seat.participant.id, delta)}
        />
      ))}
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}
