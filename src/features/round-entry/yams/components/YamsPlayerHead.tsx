import React from 'react';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import type { Participant } from '@/domain/game/types';
import { useTheme } from '@/theme/ThemeProvider';
import { NameOnTouch } from '@/ui/feedback/NameOnTouch';

/** The player a column of the score sheet belongs to. */
export interface YamsPlayerHeadProps {
  readonly seat: Participant;
  readonly name: string;
}

/** A column's head where the name does not fit: the player's avatar, their name in a bubble once touched. */
export function YamsPlayerHead({ seat, name }: Readonly<YamsPlayerHeadProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <NameOnTouch name={name}>
      <ParticipantAvatar seat={seat} size={th.size.avatarLg} />
    </NameOnTouch>
  );
}
