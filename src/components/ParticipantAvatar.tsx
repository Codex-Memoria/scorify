import React from 'react';
import type { Participant } from '@/domain/game/types';
import { useParticipantName } from '@/hooks/useParticipantName';
import { Avatar } from '@/ui/display/Avatar';

/** The seat an avatar stands for, its size in points, and whether it is faded. */
export interface ParticipantAvatarProps {
  readonly seat: Participant;
  readonly size: number;
  readonly dim?: boolean;
}

/** A seat's badge: its initials on the seat's colour, which sets apart two players of one colour (distinctColors). */
export function ParticipantAvatar({ seat, size, dim }: Readonly<ParticipantAvatarProps>): React.JSX.Element {
  const name = useParticipantName();
  return <Avatar name={name(seat)} color={seat.color} size={size} guest={!!seat.guestName} dim={dim} />;
}
