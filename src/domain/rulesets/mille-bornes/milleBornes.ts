import type { ParticipantId } from '@/domain/game/ids';
import { entriesOf } from '@/lib/records';

/**
 * 1000 Bornes scoring for one hand, per the Winning Moves rules. Pure functions: each player's or
 * team's run in, their scores out. Only the side that reached exactly 1000 km scores the trip bonuses.
 */

/** What one side laid during the hand: distance, safeties, coups fourrés and 200 km cards. */
export interface MilleBornesRun {
  /** Kilometres laid, 0 to 1000. */
  readonly km: number;
  /** Safeties laid, 0 to 4. */
  readonly safeties: number;
  /** Safeties laid as a coup fourré, at most `safeties`. */
  readonly coupsFourres: number;
  /** 200 km cards laid, 0 to 2: a trip finished without any is a safe trip. */
  readonly twoHundreds: number;
}

/** One hand as entered: each side's run, by participant id, and whether the trip ended in a delayed action. */
export interface MilleBornesHand {
  readonly runs: Readonly<Record<ParticipantId, MilleBornesRun>>;
  /** The trip was completed after the draw pile ran out. */
  readonly delayedAction: boolean;
}

/** The trip bonuses the finisher's run earns besides the delayed action, which the players declare. */
export interface TripBonuses {
  /** Finished without any 200 km card. */
  readonly safeTrip: boolean;
  /** No other side laid any distance. */
  readonly shutOut: boolean;
}

/** Each side's score for the hand, or why it cannot have happened: two sides at 1000 km, or more than four safeties. */
export type MilleBornesResult =
  | { readonly ok: true; readonly scores: Readonly<Record<ParticipantId, number>> }
  | { readonly ok: false; readonly reason: 'twoFinishers' | 'tooManySafeties' };

/** The value of a distance card, in km. */
export type Distance = (typeof DISTANCE_CARDS)[number];
/** The distance cards a side laid, by value. */
export type DistancePlays = Readonly<Partial<Record<Distance, number>>>;

/** A safety (botte), proof against one family of attacks: out of gas, flat tire, accident, or speed limit and stop. */
export type Safety = (typeof SAFETY_CARDS)[number];
/** Who laid each safety card, and whether as a coup fourré; the deck holds one of each. */
export type SafetyHolders = Readonly<Partial<Record<Safety, { readonly sideId: ParticipantId; readonly coupFourre: boolean }>>>;

/** Length of the trip in km: a side completes it by reaching exactly 1000. */
export const RACE_KM = 1000;
/** Kilometres on each distance card, smallest first. */
export const DISTANCE_CARDS = [25, 50, 75, 100, 200] as const;
/** The most cards of each distance a side can lay: those in the deck, but for the 200, of which the rules allow two. */
const MOST_LAID: Readonly<Record<Distance, number>> = { 25: 10, 50: 10, 75: 10, 100: 12, 200: 2 };
/** The four safeties, one of each in the deck. */
export const SAFETY_CARDS = ['extraTank', 'punctureProof', 'drivingAce', 'rightOfWay'] as const;
/** The deck holds four safeties (bottes), one per family of attacks. */
const SAFETIES = SAFETY_CARDS.length;

const BONUS = {
  safety: 100,
  allSafeties: 300,
  coupFourre: 300,
  tripCompleted: 400,
  delayedAction: 300,
  safeTrip: 300,
  shutOut: 500,
} as const;

/** Which of the sides `ids` reached exactly 1000 km: the hand ends there, so there is at most one. */
export const finishers = (ids: readonly ParticipantId[], runs: MilleBornesHand['runs']): ParticipantId[] =>
  ids.filter((id) => runs[id]?.km === RACE_KM);

/** Which trip bonuses the side `finisherId` earns from the runs. */
export function tripBonuses(runs: MilleBornesHand['runs'], finisherId: ParticipantId): TripBonuses {
  return {
    safeTrip: runs[finisherId]?.twoHundreds === 0,
    shutOut: entriesOf(runs).every(([id, run]) => id === finisherId || run.km === 0),
  };
}

/** Each side's score for the hand, or why the hand of the sides `ids` as entered cannot have happened. */
export function milleBornesScores(ids: readonly ParticipantId[], hand: MilleBornesHand): MilleBornesResult {
  const done = finishers(ids, hand.runs);
  if (done.length > 1) return { ok: false, reason: 'twoFinishers' };
  const safeties = Object.values(hand.runs).reduce((sum, run) => sum + run.safeties, 0);
  if (safeties > SAFETIES) return { ok: false, reason: 'tooManySafeties' };
  const [finisherId] = done;
  const scores = Object.fromEntries(
    entriesOf(hand.runs).map(([id, run]) => [id, runScore(run) + (id === finisherId ? tripBonus(hand, finisherId) : 0)])
  );
  return { ok: true, scores };
}

const runScore = (run: MilleBornesRun) =>
  run.km + BONUS.safety * run.safeties + (run.safeties === SAFETIES ? BONUS.allSafeties : 0) + BONUS.coupFourre * run.coupsFourres;

function tripBonus(hand: MilleBornesHand, finisherId: ParticipantId): number {
  const { safeTrip, shutOut } = tripBonuses(hand.runs, finisherId);
  return BONUS.tripCompleted + (hand.delayedAction ? BONUS.delayedAction : 0) + (safeTrip ? BONUS.safeTrip : 0) + (shutOut ? BONUS.shutOut : 0);
}

/** Kilometres a side covered with the distance cards it laid. */
export const kmOf = (plays: DistancePlays): number => DISTANCE_CARDS.reduce((sum, d) => sum + d * (plays[d] ?? 0), 0);

/** Whether one more `distance` card can be laid: never past 1000 km, nor past the most of its distance. */
export function canLay(plays: DistancePlays, distance: Distance): boolean {
  return kmOf(plays) + distance <= RACE_KM && (plays[distance] ?? 0) < MOST_LAID[distance];
}

/** The safeties after `sideId` taps `card`. */
export function tapSafety(holders: SafetyHolders, card: Safety, sideId: ParticipantId): SafetyHolders {
  const held = holders[card];
  // Taps go laid, then coup fourré, then back in the deck; tapping a card another side holds moves it to `sideId`, laid.
  if (held?.sideId === sideId && held.coupFourre) {
    const rest = { ...holders };
    delete rest[card];
    return rest;
  }
  return { ...holders, [card]: { sideId, coupFourre: held?.sideId === sideId } };
}

/** A side's run from the cards it laid. */
export function runOf(plays: DistancePlays, holders: SafetyHolders, sideId: ParticipantId): MilleBornesRun {
  const mine = SAFETY_CARDS.filter((c) => holders[c]?.sideId === sideId);
  return { km: kmOf(plays), safeties: mine.length, coupsFourres: mine.filter((c) => holders[c]?.coupFourre).length, twoHundreds: plays[200] ?? 0 };
}
