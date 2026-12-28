import React from 'react';
import { avatarPlace } from '@/domain/avatars/avatars';
import type { Player } from '@/domain/game/types';
import { Avatar } from '@/ui/display/Avatar';

/** The player a badge stands for, its size in points, and whether it is faded. */
export interface PlayerAvatarProps {
  readonly player: Pick<Player, 'name' | 'avatar'>;
  readonly size: number;
  readonly dim?: boolean;
}

/** A registered player's badge: their initials, on the colour of their avatar. */
export function PlayerAvatar({ player, size, dim }: Readonly<PlayerAvatarProps>): React.JSX.Element {
  return <Avatar name={player.name} color={avatarPlace(player.avatar)} size={size} dim={dim} />;
}
