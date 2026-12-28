import React from 'react';
import { avatarPlace } from '@/domain/avatars/avatars';
import type { Player } from '@/domain/game/types';
import { Avatar } from '@/ui/display/Avatar';
import { AVATAR_IMAGES } from '@/utils/avatarImages';

/** The player a badge stands for, its size in points, and whether it is faded. */
export interface PlayerAvatarProps {
  readonly player: Pick<Player, 'name' | 'avatar'>;
  readonly size: number;
  readonly dim?: boolean;
}

/** A registered player's badge: their avatar, ringed in its colour. */
export function PlayerAvatar({ player, size, dim }: Readonly<PlayerAvatarProps>): React.JSX.Element {
  return <Avatar name={player.name} color={avatarPlace(player.avatar)} image={AVATAR_IMAGES[player.avatar]} size={size} dim={dim} />;
}
