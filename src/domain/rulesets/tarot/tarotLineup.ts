import type { ParticipantId } from '@/domain/game/ids';

/**
 * Who plays with whom in a Tarot deal: the taker, and with five players the partner holding the
 * called king, or nobody when the taker called a king of their own.
 */
export interface TarotLineup {
  /** Players at the table: three to five. */
  readonly seats: number;
  readonly takerId?: ParticipantId;
  /** Five players: the seat that answered the call. */
  readonly calledId?: ParticipantId;
  /** Five players: the taker called a king they held, and plays alone. */
  readonly selfCalled: boolean;
}

/** What the line-up still needs, or whether the attack is the taker alone or a pair. */
export type TarotStage = 'pickTaker' | 'pickPartner' | 'alone' | 'pair';
/** A seat's part in the deal; `takerAlone` is a five-player taker who called their own king. */
export type TarotRole = 'taker' | 'takerAlone' | 'partner' | 'defense';

/** Where the line-up stands: the taker or the partner still to pick, or the attack settled. */
export function tarotStage({ seats, takerId, calledId, selfCalled }: TarotLineup): TarotStage {
  if (!takerId) return 'pickTaker';
  if (seats !== 5 || selfCalled) return 'alone';
  return calledId ? 'pair' : 'pickPartner';
}

/** The deal's partner as tarotScores reads it: the taker's own id when they called themselves. */
export function dealPartnerId(lineup: TarotLineup): ParticipantId | undefined {
  if (lineup.seats !== 5) return undefined;
  return lineup.selfCalled ? lineup.takerId : lineup.calledId;
}

/** A seat's part in the deal, once there is a taker. */
export function tarotRole(lineup: TarotLineup, seatId: ParticipantId): TarotRole | undefined {
  const stage = tarotStage(lineup);
  if (stage === 'pickTaker') return undefined;
  if (seatId === lineup.takerId) return lineup.seats === 5 && lineup.selfCalled ? 'takerAlone' : 'taker';
  return stage === 'pair' && seatId === lineup.calledId ? 'partner' : 'defense';
}
