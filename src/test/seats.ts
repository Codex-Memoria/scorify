import type { ParticipantId } from '@/domain/game/ids';
import { toParticipantId } from '@/domain/game/ids';

/** A table by seat id, written with the plain keys a test's seats are made from (`{ a: 10, b: 4 }`). */
export function bySeat<T>(values: Readonly<Record<string, T>>): Readonly<Record<ParticipantId, T>> {
  return values;
}

/** Seat ids from the plain names a test's seats are made from. */
export function seatIds(...ids: readonly string[]): ParticipantId[] {
  return ids.map(toParticipantId);
}
