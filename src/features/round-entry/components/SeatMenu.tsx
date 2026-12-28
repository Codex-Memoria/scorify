import React from 'react';
import { View } from 'react-native';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { ParticipantId } from '@/domain/game/ids';
import type { SeatTabsProps } from '@/features/round-entry/components/SeatTabs';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { ChoiceMenu } from '@/ui/forms/ChoiceMenu';

/** The seat tabs as one list, for the largest text where tabs do not fit (decision 0014). */
export function SeatMenu({ seats, current, onSelect }: Readonly<Omit<SeatTabsProps, 'refused'>>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const options = seats
    .filter((seat) => !seat.isClosed)
    .map(({ participant, name, standing }) => ({
      value: participant.id,
      label: standing ? tr.finalScore.seatTotal(name, tr.format.score(standing.total)) : name,
    }));
  const shown = seats.find((seat) => seat.participant.id === current);
  return (
    <View style={{ marginBottom: th.space.xs }}>
      <ChoiceMenu<ParticipantId>
        label={tr.finalScore.pickSeat}
        options={options}
        value={current}
        onChange={onSelect}
        leading={shown ? <SeatAvatars seat={shown.participant} size={th.size.avatarSm} /> : undefined}
      />
    </View>
  );
}
