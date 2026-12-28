import type { AvatarId } from '@/domain/avatars/avatars';
import type { ColorChoice, Member, NewSoloSeat, Player } from '@/domain/game/types';

/** The people of the game being set up, as its reducer, hook and views share them. */

/** A seat at the new game's table, before the game gives it an id. */
export type Seat = NewSoloSeat;

/** A saved player who can be seated. */
export type Person = Pick<Player, 'id' | 'name' | 'avatar'>;

/** A seated person as the line-up shows them, with their avatar when they are a saved player. */
export type TeamMember = Member & {
  readonly name: string;
  readonly color: ColorChoice;
  readonly avatar: AvatarId | undefined;
};
