import React from 'react';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import type { RankingEntry } from '@/domain/game/scoring';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';

/** The seat on top of a step, whether it won, and what touching it opens. */
export interface PodiumStepAvatarProps {
  readonly row: RankingEntry;
  readonly first: boolean;
  /** The seat's name, which names the avatar as a button. */
  readonly label: string;
  /** Opens the seat's detail; none, the avatar is a picture only, as on the podium during a game. */
  readonly onOpen: (() => void) | undefined;
}

/** The seat's avatar on top of a step, larger for the winner; a button opening the seat's detail when the podium offers it. */
export function PodiumStepAvatar({ row, first, label, onOpen }: Readonly<PodiumStepAvatarProps>): React.JSX.Element {
  const th = useTheme();
  const avatar = <ParticipantAvatar seat={row.participant} size={first ? th.size.avatarXl : th.size.avatarLg} />;
  if (!onOpen) return avatar;
  return (
    <Tappable accessibilityRole="button" accessibilityLabel={label} onPress={onOpen}>
      {avatar}
    </Tappable>
  );
}
