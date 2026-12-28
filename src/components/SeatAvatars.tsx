import React from 'react';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import type { Participant } from '@/domain/game/types';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';

/** The seat to show, and the size of each avatar in points. */
export interface SeatAvatarsProps {
  readonly seat: Participant;
  readonly size: number;
  readonly dim?: boolean;
}

/** Members' avatars side by side: a larger team goes on under them, which leaves its name the room beside. */
const MEMBERS_PER_LINE = 2;

/** A player's avatar, or each member's for a team, ringed in the team's colour. */
export function SeatAvatars({ seat, size, dim = false }: Readonly<SeatAvatarsProps>): React.JSX.Element {
  const th = useTheme();
  if (!seat.members) return <ParticipantAvatar seat={seat} size={size} dim={dim} />;
  const { id, color, members } = seat;
  return (
    <Row wrap gap="xxs" style={{ maxWidth: MEMBERS_PER_LINE * size + (MEMBERS_PER_LINE - 1) * th.space.xxs }}>
      {members.map((member, place) => (
        <ParticipantAvatar key={member.playerId ?? `guest-${place}`} seat={{ ...member, id, color }} size={size} dim={dim} />
      ))}
    </Row>
  );
}
