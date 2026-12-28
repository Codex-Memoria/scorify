import React from 'react';
import type { ParticipantId } from '@/domain/game/ids';
import type { Participant } from '@/domain/game/types';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';

/** A seat as its tab shows it. */
export interface TabbedSeat {
  readonly participant: Participant;
  readonly name: string;
  /** Null until something of theirs is entered. */
  readonly standing: { readonly total: number } | null;
  /** What a screen reader says of the tab, where the name and total say less. */
  readonly label?: string;
  /** Nothing is left to enter for them, so their tab does not open. */
  readonly isClosed?: boolean;
}

/** The seats, the one shown, and the one holding a refused box. */
export interface SeatTabsProps {
  readonly seats: readonly TabbedSeat[];
  readonly current: ParticipantId;
  readonly refused?: ParticipantId | undefined;
  readonly onSelect: (id: ParticipantId) => void;
}

interface SeatTabProps extends Pick<SeatTabsProps, 'onSelect'> {
  readonly seat: TabbedSeat;
  readonly isOn: boolean;
  readonly isRefused: boolean;
}

/** Five tabs a row inside the page's margins on a 360 dp phone. */
const TAB_WIDTH_PT = 60;

/** One tab per seat with its total so far, announced as a radio group. */
export function SeatTabs({ seats, current, refused, onSelect }: Readonly<SeatTabsProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row
      wrap
      gap="xs"
      accessibilityRole="radiogroup"
      accessibilityLabel={tr.finalScore.pickSeat}
      style={{ padding: th.space.xs, borderRadius: th.radius.card, backgroundColor: th.segment.surface.track }}
    >
      {seats.map((seat) => (
        <SeatTab
          key={seat.participant.id}
          seat={seat}
          isOn={seat.participant.id === current}
          isRefused={seat.participant.id === refused}
          onSelect={onSelect}
        />
      ))}
    </Row>
  );
}

function SeatTab({ seat, isOn, isRefused, onSelect }: Readonly<SeatTabProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const look = th.segment.surface;
  const ink = isOn ? look.on.fg : look.text;
  const total = seat.standing ? tr.format.score(seat.standing.total) : '—';
  return (
    <Pressable
      onPress={() => onSelect(seat.participant.id)}
      disabled={seat.isClosed}
      accessibilityRole="radio"
      accessibilityState={{ checked: isOn }}
      accessibilityLabel={seat.label ?? tr.common.labelled(seat.name, seat.standing ? total : tr.finalScore.toEnter)}
      style={{
        flexGrow: 1,
        flexBasis: TAB_WIDTH_PT,
        minHeight: th.size.touch,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: look.itemRadius,
        backgroundColor: isOn ? look.on.bg : 'transparent',
        borderWidth: th.border.thick,
        borderColor: isRefused ? th.colors.loss.border : 'transparent',
        opacity: seat.isClosed ? th.opacity.disabled : 1,
      }}
    >
      <Body size="small" color={ink} numberOfLines={1} adjustsFontSizeToFit>
        {seat.name}
      </Body>
      <Body size="body" weight="bold" color={ink}>
        {total}
      </Body>
    </Pressable>
  );
}
