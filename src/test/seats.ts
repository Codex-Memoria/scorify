import type { ParticipantId } from '@/domain/game/ids';
import { toParticipantId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';
import type { Tuple } from './required';
import { firstOf } from './required';

/** The ids of the game's first `count` seats, as a tuple to destructure; a game with fewer fails the test. */
export function seatIdsOf<N extends number>(game: Pick<Game, 'participants'>, count: N): Tuple<ParticipantId, N> {
  return firstOf(
    game.participants.map((p) => p.id),
    count,
    'seats'
  );
}

/** A table by seat id, written with the plain keys a test's seats are made from (`{ a: 10, b: 4 }`). */
export function bySeat<T>(values: Readonly<Record<string, T>>): Readonly<Record<ParticipantId, T>> {
  return values;
}

/** Seat ids from the plain names a test's seats are made from. */
export function seatIds(...ids: readonly string[]): ParticipantId[] {
  return ids.map(toParticipantId);
}
