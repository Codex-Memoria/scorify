import type { DealRecord } from '@/domain/game/types';
import { toParticipantId } from '@/domain/game/ids';

/** A Belote deal: seat `a` takes 100 card points at hearts, with no belote, announcement or capot; fields given replace those. */
export function aDeal(over: Partial<DealRecord> = {}): DealRecord {
  return { taker: toParticipantId('a'), takerPoints: 100, capot: 'none', trump: 'hearts', belotes: {}, announced: {}, ...over };
}
