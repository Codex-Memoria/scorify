import React, { useState } from 'react';
import type { ParticipantId } from '@/domain/game/ids';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { ScoringHelp } from '@/features/round-entry/components/ScoringHelp';
import { SeatSwitch } from '@/features/round-entry/components/SeatSwitch';
import { SeatLinesCard } from '@/features/round-entry/lines/components/SeatLinesCard';
import type { LineSheetView } from '@/features/round-entry/lines/hooks/useLineSheetScreen';
import { useSeatPages } from '@/features/round-entry/lines/hooks/useSeatPages';
import { typedBoxIds } from '@/features/round-entry/lines/utils/lineSheetRows';
import { sheetSections } from '@/features/round-entry/lines/utils/sheetSections';
import { useI18n } from '@/i18n';
import { useFieldChain } from '@/ui/forms/useFieldChain';
import { useKeyboardCovering } from '@/ui/layout/useKeyboardCovering';

/** The sheet by lines to fill. */
export interface SeatSheetProps {
  readonly sheet: LineSheetView;
}

/** The sheet by lines, one seat at a time: a tab per seat (a list under the largest text), their lines, then on to the next seat left to enter. */
export function SeatSheet({ sheet }: Readonly<SeatSheetProps>): React.JSX.Element {
  const { tr, locale } = useI18n();
  const isTyping = useKeyboardCovering();
  const { current, next, select, scroller } = useSeatPages(sheet.seats);
  // Closed again with the next seat: its page starts on its boxes, not on the reminder.
  const [helpedSeat, setHelpedSeat] = useState<ParticipantId>();
  const page = sheet.linesOf(current.participant.id);
  const goTo = (seat: ParticipantId): void => {
    sheet.finishSeat(current.participant.id);
    select(seat);
  };
  const fields = useFieldChain(typedBoxIds(page));

  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      freeEntryLabel={tr.finalScore.freeEntry}
      title={sheet.title}
      // While a seat is left to enter, the button goes to it.
      validateLabel={next ? tr.finalScore.nextSeat(next.name) : sheet.validateLabel}
      canValidate={next !== undefined || sheet.ready}
      saving={sheet.saving}
      onValidate={next ? () => goTo(next.participant.id) : sheet.validate}
      // The keyboard covers half the screen, and its return key goes from box to box.
      isButtonHidden={isTyping}
      scrollRef={scroller}
    >
      <SeatSwitch seats={sheet.seats} current={current.participant.id} refused={sheet.refusedSeat} onSelect={select} />
      <ScoringHelp
        catalogId={sheet.catalogId}
        winText={sheet.winText}
        sheet={{ lines: sheet.sheetLines, seatCount: sheet.seats.length }}
        open={helpedSeat === current.participant.id}
        onToggle={() => setHelpedSeat((seat) => (seat === current.participant.id ? undefined : current.participant.id))}
        onOpenGuide={sheet.openGuide}
      />
      <SeatLinesCard
        // A box is known by its line: kept from one seat to the next, it would go on being typed in, for another player.
        key={current.participant.id}
        entry={{ seat: current, fields, allowNegative: sheet.allowNegative, onType: sheet.type }}
        sections={sheetSections(tr, locale, { lines: page, values: sheet.valuesOf(current.participant.id) })}
      />
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}
