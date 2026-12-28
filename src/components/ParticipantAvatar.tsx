import React from 'react';
import type { Participant } from '@/domain/game/types';
import { useParticipantName } from '@/hooks/useParticipantName';
import { usePlayer } from '@/store/selectors';
import { Avatar } from '@/ui/display/Avatar';
import { AVATAR_IMAGES } from '@/utils/avatarImages';

/** The seat an avatar stands for, its size in points, and whether it is faded. */
export interface ParticipantAvatarProps {
  readonly seat: Participant;
  readonly size: number;
  readonly dim?: boolean;
}

/**
 * A seat's badge: a registered player's avatar ringed in the seat's colour, which sets apart two
 * avatars of one colour (distinctColors), or initials for a guest or a team.
 */
export function ParticipantAvatar({ seat, size, dim }: Readonly<ParticipantAvatarProps>): React.JSX.Element {
  const name = useParticipantName();
  const player = usePlayer(seat.playerId);
  const image = player ? AVATAR_IMAGES[player.avatar] : undefined;
  return <Avatar name={name(seat)} color={seat.color} image={image} size={size} guest={!!seat.guestName} dim={dim} />;
}
