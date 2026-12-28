import { avatarPlace } from '@/domain/avatars/avatars';
import { isNumber } from '@/lib/guards';
import type { ColorChoice, Game, Player } from './types';

/** Seat colours in a game: one per seat, and each registered player's colour, from their avatar (decision 0011). */

/** Player colours in every theme's palette; a test keeps every theme at this size. */
export const PALETTE_SIZE = 10;

/** A palette place: a whole number from 0. */
export function isColorChoice(v: unknown): v is ColorChoice {
  return isNumber(v) && Number.isInteger(v) && v >= 0;
}

/** The place of `color` in a palette of `paletteSize` colours, the colour wrapping round past its last place. */
export function wrapToPalette(color: ColorChoice, paletteSize: number): number {
  return ((color % paletteSize) + paletteSize) % paletteSize;
}

/**
 * Gives every seat its own colour in a game: the first seat on a colour keeps it, later ones
 * sharing it take the first colour no seat wears. Past `paletteSize` seats, colours must repeat.
 */
export function distinctColors<T extends { readonly color: ColorChoice }>(seats: readonly T[], paletteSize: number): T[] {
  const worn = new Set(seats.map((seat) => wrapToPalette(seat.color, paletteSize)));
  const kept = new Set<number>();
  const firstFree = () => Array.from({ length: paletteSize }, (_, i) => i).find((c) => !worn.has(c));
  return seats.map((seat) => {
    const own = wrapToPalette(seat.color, paletteSize);
    const color = kept.has(own) ? (firstFree() ?? own) : own;
    kept.add(color);
    worn.add(color);
    return color === seat.color ? seat : { ...seat, color };
  });
}

/**
 * A game as it should look now: registered players take the colour of their current avatar (the
 * game only links to them), then seats sharing a colour are spread out. Guests and teams keep theirs.
 */
export function withLiveColors<G extends Pick<Game, 'participants'>>(
  game: G,
  players: readonly Pick<Player, 'id' | 'avatar'>[],
  paletteSize: number
): G {
  const colorOf = new Map(players.map((p) => [p.id, avatarPlace(p.avatar)]));
  const live = game.participants.map((p) => {
    const color = p.playerId ? colorOf.get(p.playerId) : undefined;
    return color === undefined || color === p.color ? p : { ...p, color };
  });
  const participants = distinctColors(live, paletteSize);
  return participants.every((p, i) => p === game.participants[i]) ? game : { ...game, participants };
}
