import { PALETTE_SIZE, wrapToPalette } from '@/domain/game/colors';
import type { Seat } from '@/features/new-game/utils/lineUp';

/** The first palette place nobody at the table has; past the palette, places repeat in seat order. */
export function freeSeatPlace(seats: readonly Seat[]): number {
  const used = new Set(seats.map((s) => wrapToPalette(s.color, PALETTE_SIZE)));
  return Array.from({ length: PALETTE_SIZE }, (_, place) => place).find((place) => !used.has(place)) ?? seats.length % PALETTE_SIZE;
}
