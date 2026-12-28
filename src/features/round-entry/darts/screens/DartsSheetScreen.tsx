import React from 'react';
import { BoardEntry } from '@/features/round-entry/darts/components/BoardEntry';
import { DartKeypad } from '@/features/round-entry/darts/components/DartKeypad';
import { DartsStandings } from '@/features/round-entry/darts/components/DartsStandings';
import { StandingsLine } from '@/features/round-entry/darts/components/StandingsLine';
import { VisitSlots } from '@/features/round-entry/darts/components/VisitSlots';
import { VisitStatusPanel } from '@/features/round-entry/darts/components/VisitStatusPanel';
import type { DartsSheet } from '@/features/round-entry/darts/hooks/useDartsSheetScreen';
import { useDartsSheetScreen } from '@/features/round-entry/darts/hooks/useDartsSheetScreen';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { RoundEndBanner } from '@/features/round-entry/components/RoundEndBanner';
import type { RoundEnd } from '@/features/round-entry/utils/roundEnd';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { useT } from '@/i18n';
import { TextLink } from '@/ui/buttons/TextLink';
import { Body } from '@/ui/typography/Body';

interface KeypadEntryProps {
  readonly sheet: DartsSheet;
}

/** The banner's warning on the last turn of a game limited in visits. */
const LAST_TURN: RoundEnd = { reason: 'last' };

/** The darts visit sheet: each dart goes in as it lands, on the board or the keypad, with no free entry. */
export default function DartsSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useDartsSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  // On the board the standings fold into one line, to leave the board whole on the screen.
  const isBoardMode = sheet.input.mode === 'board';
  return (
    <DealSheet
      onCancel={sheet.cancel}
      title={sheet.title}
      validateLabel={tr.darts.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.recordVisit}
    >
      <Body size="small" muted tone="page" accessibilityLabel={sheet.rulesA11y}>
        {sheet.rulesLine}
      </Body>
      {sheet.isLastTurn ? <RoundEndBanner end={LAST_TURN} /> : null}
      {isBoardMode ? <StandingsLine rows={sheet.standings} /> : <DartsStandings rows={sheet.standings} />}
      <VisitSlots slots={sheet.slots} />
      <VisitStatusPanel status={sheet.status} announcement={sheet.announcement} closed={!sheet.canThrow} />
      {isBoardMode ? <BoardEntry input={sheet.input} canThrow={sheet.canThrow} canUndo={sheet.canUndo} /> : <KeypadEntry sheet={sheet} />}
      {sheet.correctLast ? <TextLink label={sheet.correctLast.label} onPress={sheet.correctLast.run} tone="page" /> : null}
    </DealSheet>
  );
}

function KeypadEntry({ sheet }: Readonly<KeypadEntryProps>): React.JSX.Element {
  const { input } = sheet;
  return (
    <DartKeypad
      ring={input.keypadRing}
      onRing={input.setKeypadRing}
      canThrow={sheet.canThrow}
      onDart={input.add}
      canUndo={sheet.canUndo}
      onUndo={input.undo}
      onShowBoard={input.isBoardAvailable ? () => input.setMode('board') : undefined}
    />
  );
}
