import React from 'react';
import { View } from 'react-native';
import type { Participant } from '@/domain/game/types';
import { DealerBadge } from '@/components/DealerBadge';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { useTheme } from '@/theme/ThemeProvider';

/** The seat shown, and whether it deals the next round. */
export interface SheetAvatarProps {
  readonly seat: Participant;
  readonly deals: boolean;
}

/** A seat's avatar in the score sheet, with the dealer's badge on its corner. */
export function SheetAvatar({ seat, deals }: Readonly<SheetAvatarProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View>
      <ParticipantAvatar seat={seat} size={th.size.avatarSm} />
      {deals ? <DealerBadge compact /> : null}
    </View>
  );
}
