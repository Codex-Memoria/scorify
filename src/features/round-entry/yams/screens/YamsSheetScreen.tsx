import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import type { DealSheetProps } from '@/features/round-entry/components/DealSheet';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { SeatSwitch } from '@/features/round-entry/components/SeatSwitch';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { YamsScoreSheet } from '@/features/round-entry/yams/components/YamsScoreSheet';
import { YamsSeatCard } from '@/features/round-entry/yams/components/YamsSeatCard';
import { YamsSheetNames } from '@/features/round-entry/yams/components/YamsSheetNames';
import type { YamsSheet } from '@/features/round-entry/yams/hooks/useYamsSheetScreen';
import { useYamsSheetScreen } from '@/features/round-entry/yams/hooks/useYamsSheetScreen';
import type { YamsTable } from '@/features/round-entry/yams/hooks/useYamsTable';
import { useYamsTable } from '@/features/round-entry/yams/hooks/useYamsTable';
import type { YamsPlayer } from '@/features/round-entry/yams/utils/yamsPlayer';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';

type Footer = Pick<DealSheetProps, 'validateLabel' | 'canValidate' | 'onValidate'>;

interface YamsTurnProps {
  readonly sheet: YamsSheet;
}

interface PlayerPageProps {
  readonly sheet: YamsSheet;
  readonly player: YamsPlayer;
}

/** The place of the names among the whole sheet's children (overviewOf): they stay in sight over its rows. */
const NAMES_PLACE = 1;

/** Yams turn sheet: each player in turn picks a box and its points, then the whole sheet before the turn is saved. */
export default function YamsSheetScreen(): React.JSX.Element {
  const sheet = useYamsSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  return <YamsTurn sheet={sheet} />;
}

/** One sheet for every page of the turn: its header and button stay in place, a screen reader's focus with them. */
function YamsTurn({ sheet }: Readonly<YamsTurnProps>): React.JSX.Element {
  const tr = useT();
  const table = useYamsTable(sheet.columns.length);
  const player = sheet.isOverview ? undefined : sheet.current;

  return (
    <DealSheet
      onCancel={sheet.cancel}
      title={sheet.title}
      {...footerOf(tr, sheet, player)}
      saving={sheet.saving}
      scrollRef={sheet.scroller}
      pinnedChild={player ? undefined : NAMES_PLACE}
    >
      {player ? <PlayerPage sheet={sheet} player={player} /> : overviewOf(sheet, table)}
    </DealSheet>
  );
}

/** A player's page leads to the next one left to enter, then to the whole sheet, which saves the turn. */
function footerOf(tr: Dict, sheet: YamsSheet, player: YamsPlayer | undefined): Footer {
  if (!player) return { validateLabel: sheet.validateLabel, canValidate: sheet.canValidate, onValidate: sheet.validate };
  const { next } = sheet;
  if (next) return { validateLabel: tr.finalScore.nextSeat(next.name), canValidate: true, onValidate: () => sheet.show(next.seat.id) };

  return { validateLabel: tr.yams.showSheet, canValidate: true, onValidate: sheet.showOverview };
}

function PlayerPage({ sheet, player }: Readonly<PlayerPageProps>): React.JSX.Element {
  const tr = useT();
  return (
    <>
      <SeatSwitch seats={sheet.seats} current={player.seat.id} onSelect={sheet.show} />
      <YamsSeatCard
        key={player.seat.id}
        player={player}
        openBox={sheet.openBox}
        onToggleBox={sheet.toggleBox}
        onPoints={sheet.pickPoints}
        onToggleCross={sheet.toggleCross}
      />
      {player.asksExtraYams ? (
        <OptionSwitch
          label={tr.yams.extraYams}
          sub={tr.yams.extraYamsHint}
          isOn={player.entry?.isExtraYams === true}
          onPress={sheet.toggleExtraYams}
        />
      ) : null}
    </>
  );
}

/** The whole sheet as children of the scroll view itself, which pins none but its own; the hint keeps its place when it says nothing. */
function overviewOf(sheet: YamsSheet, table: YamsTable): React.JSX.Element[] {
  return [
    <CorrectionHint key="hint" isShown={sheet.current !== undefined} />,
    <YamsSheetNames key="names" columns={sheet.columns} table={table} />,
    <YamsScoreSheet key="rows" columns={sheet.columns} table={table} onPick={sheet.show} />,
  ];
}

function CorrectionHint({ isShown }: Readonly<{ isShown: boolean }>): React.JSX.Element | null {
  const tr = useT();
  const th = useTheme();
  if (!isShown) return null;
  return (
    <Body size="small" muted style={{ paddingBottom: th.space.lg }}>
      {tr.yams.tapToCorrect}
    </Body>
  );
}
