import type { ParticipantId } from '@/domain/game/ids';
import type { HeartsVariants } from '@/domain/game/types';

/**
 * Hearts (Dame de pique) scoring for one deal. Pure function: the hearts each player took and who
 * took the queen of spades in, each player's penalty points out.
 */

/** Hearts in the deck, a penalty point each. */
export const HEARTS = 13;
const QUEEN_POINTS = 13;
/** What shooting the moon is worth: every heart and the queen. */
const MOON_POINTS = HEARTS + QUEEN_POINTS;

/** The hearts each player took; missing means none. */
export type HeartsByPlayer = Readonly<Record<ParticipantId, number>>;

/** One deal as entered: the hearts each player took and who took the queen of spades. */
export interface HeartsDeal {
  readonly hearts: HeartsByPlayer;
  readonly queenId: ParticipantId;
}

/** Each player's penalty points and the moon shooter if any, or how many hearts are still to give out. */
export type HeartsResult =
  | { readonly ok: true; readonly scores: Readonly<Record<ParticipantId, number>>; readonly moonId?: ParticipantId }
  /** `missing` hearts are still to be given out; negative when too many were entered. */
  | { readonly ok: false; readonly reason: 'heartsCount'; readonly missing: number };

/** How many hearts the players took between them. */
export function heartsGiven(hearts: HeartsByPlayer): number {
  return Object.values(hearts).reduce((sum, count) => sum + count, 0);
}

/** The hearts once `playerId` takes `delta` more: no player holds fewer than none, and all of them together no more than the deck. */
export function withHearts(hearts: HeartsByPlayer, playerId: ParticipantId, delta: number): HeartsByPlayer {
  const left = HEARTS - heartsGiven(hearts);

  return { ...hearts, [playerId]: Math.max(0, (hearts[playerId] ?? 0) + Math.min(delta, left)) };
}

/** Each heart costs 1 and the queen 13; whoever takes all of them shoots the moon. */
export function heartsScores(playerIds: readonly ParticipantId[], deal: HeartsDeal, variants: HeartsVariants = {}): HeartsResult {
  const taken = (id: ParticipantId) => Math.max(0, deal.hearts[id] ?? 0);
  const total = playerIds.reduce((sum, id) => sum + taken(id), 0);
  if (total !== HEARTS) return { ok: false, reason: 'heartsCount', missing: HEARTS - total };
  const moonId = taken(deal.queenId) === HEARTS ? deal.queenId : undefined;
  if (moonId) {
    // By default every other player takes 26 (`moon: 'others'`); with `moon: 'shooter'` the shooter takes 26 off instead.
    const shooter = variants.moon === 'shooter';
    const [shooterPoints, othersPoints] = shooter ? [-MOON_POINTS, 0] : [0, MOON_POINTS];
    const scores = Object.fromEntries(playerIds.map((id) => [id, id === moonId ? shooterPoints : othersPoints]));
    return { ok: true, scores, moonId };
  }
  return { ok: true, scores: Object.fromEntries(playerIds.map((id) => [id, taken(id) + (id === deal.queenId ? QUEEN_POINTS : 0)])) };
}
