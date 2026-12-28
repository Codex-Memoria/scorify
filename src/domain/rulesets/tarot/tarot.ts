import type { ParticipantId } from '@/domain/game/ids';

/**
 * French Tarot scoring, per the French Tarot Federation (FFT) rules. Pure functions: a deal in,
 * each player's score out, always adding up to zero.
 */

/** The taker's bid, from the lowest (petite) to the highest (garde contre). */
export type TarotContract = 'petite' | 'garde' | 'gardeSans' | 'gardeContre';
/** A side of the deal, or `none` when no side took the petit au bout. */
export type TarotSide = 'none' | 'attack' | 'defense';
/** A side that can take every trick. */
export type TarotSlamSide = Exclude<TarotSide, 'none'>;
/** The handful (poignée) shown, if any: HANDFUL_TRUMPS gives the trumps each size needs. */
export type TarotHandful = 'none' | 'simple' | 'double' | 'triple';
/** The attack's slam, or `defenseMade` when the defence takes every trick. */
export type TarotSlam = 'none' | 'announcedMade' | 'unannouncedMade' | 'announcedFailed' | 'defenseMade';

/** One Tarot deal as typed on the round sheet: taker and partner, contract, oudlers, points and bonuses. */
export interface TarotDeal {
  readonly takerId: ParticipantId;
  /** Five players: the partner called by the taker; the taker's own id when they called themselves. */
  readonly partnerId?: ParticipantId;
  readonly contract: TarotContract;
  /** Oudlers (the 1, 21 and excuse) in the attack's tricks: 0 to 3. */
  readonly oudlers: number;
  /** Card points made by the attack, out of 91, to the half point. */
  readonly points: number;
  /** Which side took the petit (the 1 of trumps) in the last trick. */
  readonly petitAuBout: TarotSide;
  readonly handful: TarotHandful;
  readonly slam: TarotSlam;
}

/** What each contract multiplies the deal's base and petit au bout by (FFT). */
export const CONTRACT_MULTIPLIER: Readonly<Record<TarotContract, number>> = { petite: 1, garde: 2, gardeSans: 4, gardeContre: 6 };
/** Card points the attack needs, by number of oudlers. */
const POINTS_NEEDED = [56, 51, 41, 36] as const;
const HANDFUL_BONUS: Readonly<Record<TarotHandful, number>> = { none: 0, simple: 20, double: 30, triple: 40 };
/** Trumps a simple, double and triple handful need, by number of players. */
export const HANDFUL_TRUMPS: Readonly<Partial<Record<number, readonly [number, number, number]>>> = {
  3: [13, 15, 18],
  4: [10, 13, 15],
  5: [8, 10, 13],
};
/** The petit au bout's bonus to the side that took it, before the contract multiplier. */
const PETIT_BONUS: Record<TarotSide, number> = { none: 0, attack: 10, defense: -10 };
const SLAM_BONUS: Record<TarotSlam, number> = { none: 0, announcedMade: 400, unannouncedMade: 200, announcedFailed: -200, defenseMade: -200 };
/** Card points in a deal, shared between the attack and the defence. */
export const TOTAL_POINTS = 91;
/** The attack's points the sheet starts on: those a taker with one oudler needs. */
export const POINTS_PRESET = 51;
/** The three oudlers, petit first. */
export const OUDLERS = ['petit', 'vingtEtUn', 'excuse'] as const;
/** An oudler: the petit (1 of trumps), the 21 of trumps or the excuse. */
export type TarotOudler = (typeof OUDLERS)[number];
/** The attack's points between which a slam is left to confirm: from `attackFloor` to under 91, and from over 0 to `defenseCeiling`. */
interface SlamBounds {
  readonly attackFloor: number;
  readonly defenseCeiling: number;
}

/**
 * An Excuse kept by the other side is swapped for a half-point card, which moves a slam by up to 4.5 points (FFT).
 * The dog adds its own, by the side it counts for: up to 27, six cards of 4.5, untouched; up to 19, four
 * queens and two jacks, once discarded by the taker, who may put no king nor oudler in it.
 */
const SLAM_BOUNDS: Readonly<Record<TarotContract, SlamBounds>> = {
  petite: { attackFloor: 87, defenseCeiling: 23.5 },
  garde: { attackFloor: 87, defenseCeiling: 23.5 },
  gardeSans: { attackFloor: 87, defenseCeiling: 31.5 },
  gardeContre: { attackFloor: 60, defenseCeiling: 4.5 },
};

/** A deal's points as its slam reads them, `allTricks` confirming a slam that they leave open. */
export interface SlamPoints {
  readonly contract: TarotContract;
  readonly points: number;
  readonly allTricks: boolean;
}

/** Card points the attack needs with `oudlers` oudlers; throws outside 0 to 3. */
export function pointsNeeded(oudlers: number): number {
  const needed = POINTS_NEEDED[oudlers];
  // A deal holds 0 to 3 oudlers: any other count is a bug.
  if (needed === undefined) throw new Error(`${oudlers} oudlers: a deal holds 0 to 3`);
  return needed;
}

/** The attack's card points kept within the deal's 91. */
export function clampedPoints(points: number): number {
  return Math.min(TOTAL_POINTS, Math.max(0, points));
}

/** Whether the attack made its contract. */
export function contractMade(deal: Pick<TarotDeal, 'oudlers' | 'points'>): boolean {
  return deal.points >= pointsNeeded(deal.oudlers);
}

/** Points over (positive) or short of the contract; a half point goes to the winning side (FFT): 40.5 for 41 is 1 short. */
export function contractGap(deal: Pick<TarotDeal, 'oudlers' | 'points'>): number {
  const gap = deal.points - pointsNeeded(deal.oudlers);
  return gap >= 0 ? Math.ceil(gap) : Math.floor(gap);
}

/** What each defender pays the attack for this deal (negative when the attack loses). */
export function dealValue(deal: TarotDeal): number {
  const multiplier = CONTRACT_MULTIPLIER[deal.contract];
  const made = contractMade(deal);
  const sign = made ? 1 : -1;
  const gap = Math.abs(contractGap(deal));
  const petit = PETIT_BONUS[deal.petitAuBout] * multiplier;
  // The handful goes to the side that wins the contract, the petit au bout to the side that took it.
  return sign * (25 + gap) * multiplier + petit + sign * HANDFUL_BONUS[deal.handful] + SLAM_BONUS[deal.slam];
}

/** Each player's score for the deal: every defender pays the deal value and the attack shares it. */
export function tarotScores(playerIds: readonly ParticipantId[], deal: Readonly<TarotDeal>): Record<ParticipantId, number> {
  const value = dealValue(deal);
  const partner = deal.partnerId && deal.partnerId !== deal.takerId ? deal.partnerId : undefined;
  const attack = new Set([deal.takerId, ...(partner ? [partner] : [])]);
  const defenders = playerIds.filter((id) => !attack.has(id));
  const pot = value * defenders.length;
  const scores: Record<ParticipantId, number> = {};
  for (const id of defenders) scores[id] = -value;
  // With five players the taker gets two thirds of the pot and the partner one third.
  if (partner) {
    scores[partner] = pot / 3;
    scores[deal.takerId] = (pot * 2) / 3;
  } else {
    scores[deal.takerId] = pot;
  }
  return scores;
}

/** The side whose slam the points leave to confirm, the dog counting for the side the contract gives it to. */
export function slamToConfirm(contract: TarotContract, points: number): TarotSlamSide | undefined {
  const { attackFloor, defenseCeiling } = SLAM_BOUNDS[contract];
  if (points >= attackFloor && points < TOTAL_POINTS) return 'attack';
  if (points > 0 && points <= defenseCeiling) return 'defense';
  return undefined;
}

/** The side that took every trick: settled by 91 or 0, or confirmed with `allTricks` where the points leave it open. */
export function slamSide({ contract, points, allTricks }: SlamPoints): TarotSlamSide | undefined {
  if (points === TOTAL_POINTS) return 'attack';
  if (points === 0) return 'defense';
  return allTricks ? slamToConfirm(contract, points) : undefined;
}

/** The deal's slam from who took every trick and whether the attack announced one. */
export function slamOf({ announced, ...deal }: SlamPoints & { readonly announced: boolean }): TarotSlam {
  const side = slamSide(deal);
  if (announced) return side === 'attack' ? 'announcedMade' : 'announcedFailed';
  if (side === 'defense') return 'defenseMade';
  return side === 'attack' ? 'unannouncedMade' : 'none';
}
