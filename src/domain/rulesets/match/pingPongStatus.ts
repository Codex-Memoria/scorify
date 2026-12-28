import type { ParticipantId } from '@/domain/game/ids';
import type { PingPongState } from './match';
import { pairOf, SET_POINT_FROM } from './match';

/** What the ping-pong sheet announces: the match won, a deuce, a set point, or who serves. */
export type PingPongStatus =
  | { readonly kind: 'won'; readonly winnerId: ParticipantId }
  | { readonly kind: 'deuce'; readonly points: number }
  | { readonly kind: 'setPoint'; readonly sideId: ParticipantId }
  | { readonly kind: 'serving' };

/** The announcement for the match so far: a deuce when the set is tied from 10–10, a set point when a side leads from 10. */
export function pingPongStatus(state: PingPongState, ids: readonly [ParticipantId, ParticipantId]): PingPongStatus {
  if (state.winnerId) return { kind: 'won', winnerId: state.winnerId };
  const [a, b] = ids;
  const [pointsA, pointsB] = pairOf(state.current, ids);
  if (Math.max(pointsA, pointsB) < SET_POINT_FROM) return { kind: 'serving' };
  if (pointsA === pointsB) return { kind: 'deuce', points: pointsA };
  return { kind: 'setPoint', sideId: pointsA > pointsB ? a : b };
}
