import { isAvatarId } from '@/domain/avatars/avatars';
import { decoded, field, read, readMoment, readName, readString, recordOf } from './reader';
import type { Decoded } from './reader';
import { toPlayerId } from '@/domain/game/ids';
import type { Player } from '@/domain/game/types';

const readAvatar = read(isAvatarId, 'not an avatar');

/** A player rebuilt from its known fields, or the refusal. */
export const decodePlayer = (v: unknown): Decoded<Player> => decoded(playerOf, v);

/** A player rebuilt from its known fields; throws the refusal, for a record that encloses it. */
export function playerOf(v: unknown): Player {
  return recordOf(v, (p) => ({
    id: field(p, 'id', (id) => toPlayerId(readString(id))),
    name: field(p, 'name', readName),
    avatar: field(p, 'avatar', readAvatar),
    createdAt: field(p, 'createdAt', readMoment),
  }));
}
