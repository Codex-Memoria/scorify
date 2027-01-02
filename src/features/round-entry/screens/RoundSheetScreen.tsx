import React from 'react';
import { ElapsedChip } from '@/components/ElapsedChip';
import { FinalRoundBanner } from '@/features/round-entry/components/FinalRoundBanner';
import { RoundEndBanner } from '@/features/round-entry/components/RoundEndBanner';
import { RoundNote } from '@/features/round-entry/components/RoundNote';
import { RoundSeatCard } from '@/features/round-entry/components/RoundSeatCard';
import { RoundSheetTitle } from '@/features/round-entry/components/RoundSheetTitle';
import { ScoringHelp } from '@/features/round-entry/components/ScoringHelp';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { ButtonBar } from '@/ui/layout/ButtonBar';
import type { RoundSheetView } from '@/features/round-entry/hooks/useRoundSheetScreen';
import { useRoundSheetScreen } from '@/features/round-entry/hooks/useRoundSheetScreen';
import { isRoundEntryAPage } from '@/features/round-entry/utils/roundEntryPage';
import { useT } from '@/i18n';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';
import { Column } from '@/ui/layout/Column';
import { useFieldChain } from '@/ui/forms/useFieldChain';
import { Screen } from '@/ui/layout/Screen';
import { SheetHeader } from '@/ui/layout/SheetHeader';

interface RoundSheetPartProps {
  readonly sheet: RoundSheetView;
}

/**
 * Free entry of a round: each seat's score typed or stepped, the round saved or a saved one corrected. With the keyboard up the help, the
 * guidance and the « Ordre » switch give way to the cards (decision 0012), unless reordering, whose switch is the way out.
 */
export default function RoundSheetScreen(): React.JSX.Element {
  const sheet = useRoundSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} isPage={isRoundEntryAPage()} onClose={sheet.close} />;
  return (
    <Screen
      scroll
      scrollRef={sheet.scroll.ref}
      avoidKeyboard
      header={<RoundSheetHeader sheet={sheet} />}
      footer={<RoundSheetFooter sheet={sheet} />}
      paddingX="lg"
      paddingTop="sm"
      paddingBottom="md"
      gap="md"
    >
      {sheet.reordering || sheet.isCompact ? null : (
        <ScoringHelp
          catalogId={sheet.catalogId}
          winText={sheet.winText}
          open={sheet.scoringHelp.open}
          onToggle={sheet.scoringHelp.toggle}
          onOpenGuide={sheet.openGuide}
        />
      )}
      <RoundSeats sheet={sheet} />
      {sheet.end ? <RoundEndBanner end={sheet.end} /> : null}
      {sheet.finalRound ? <FinalRoundBanner notice={sheet.finalRound} /> : null}
      {sheet.notices.map((notice) => (
        <NoticeBanner key={notice.message} {...notice} />
      ))}
    </Screen>
  );
}

function RoundSheetHeader({ sheet }: Readonly<RoundSheetPartProps>): React.JSX.Element {
  const tr = useT();
  return (
    <>
      <SheetHeader
        tone="hero"
        title={<RoundSheetTitle roundNumber={sheet.roundNumber} isEditing={sheet.isEditing} />}
        action={tr.common.cancel}
        onAction={sheet.close}
        trailing={<ElapsedChip startedAt={sheet.game.startedAt} />}
        isPage={isRoundEntryAPage()}
      />
      <RoundNote
        allowNegative={sheet.allowNegative}
        step={sheet.step}
        suffix={sheet.noteSuffix}
        reordering={sheet.reordering}
        isCompact={sheet.isCompact}
        onToggleOrder={sheet.toggleReordering}
      />
    </>
  );
}

function RoundSheetFooter({ sheet }: Readonly<RoundSheetPartProps>): React.JSX.Element {
  return (
    <ButtonBar
      label={sheet.validateLabel}
      reason={sheet.validateReason}
      disabled={sheet.saving}
      onPress={sheet.validate}
      paddingTop="lg"
      paddingX="lg"
      paddingBottom="xl"
    />
  );
}

/** The seats' cards, each wrapped to report where it starts, for a score to fix to be scrolled into view. */
function RoundSeats({ sheet }: Readonly<RoundSheetPartProps>): React.JSX.Element {
  const fields = useFieldChain(sheet.seats.map((seat) => seat.participant.id));
  return (
    <Column gap="lg" onLayout={sheet.scroll.onColumnLayout}>
      {sheet.seats.map((seat, i) => (
        <Column key={seat.participant.id} onLayout={(event) => sheet.scroll.onSeatLayout(seat.participant.id, event)}>
          <RoundSeatCard
            seat={seat}
            position={i}
            count={sheet.seats.length}
            step={sheet.step}
            quickButtons={sheet.quickButtons}
            allowNegative={sheet.allowNegative}
            reordering={sheet.reordering}
            actions={sheet.actions}
            field={fields.get(seat.participant.id)}
          />
        </Column>
      ))}
    </Column>
  );
}
