import { keysOf } from '@/lib/records';

/**
 * Manille scoring for two teams, per the Ducale rules. Pure function: one team's card points in,
 * both teams' scores out.
 */

/** 60 card points (ten 5, ace 4, king 3, queen 2, jack 1) and 1 per trick over 8 tricks. */
export const DEAL_POINTS = 68;
/** Half the deal's points: a team scores only what it makes above 34. */
export const HALF_POINTS = DEAL_POINTS / 2;

const CONTRE_FACTOR = { none: 1, contre: 2, surcontre: 4 } as const;

/** Whether a team doubled the deal, and the other doubled it again. */
export type ManilleContre = keyof typeof CONTRE_FACTOR;

/** The ways to double a deal, lowest first. */
export const MANILLE_CONTRES: readonly ManilleContre[] = keysOf(CONTRE_FACTOR);

/** One deal as entered: the first team's points and whether it was played without trumps. */
export interface ManilleDeal {
  /** Points made by the first team, 0 to 68; the other team made the rest. */
  readonly points: number;
  /** Played without trumps: the points scored are doubled. */
  readonly noTrump: boolean;
  /** A contre doubles the points scored, a surcontre doubles them again. */
  readonly contre: ManilleContre;
}

/** The deal's winner, 0 for the first team and 1 for the second, from the first team's points; none on a tie at 34. */
export function dealWinner(firstPoints: number): 0 | 1 | undefined {
  if (firstPoints === HALF_POINTS) return undefined;
  return firstPoints > HALF_POINTS ? 0 : 1;
}

/** The first team's points moved by `delta`, kept within the deal's 68. */
export function shiftedPoints(firstPoints: number, delta: number): number {
  return Math.min(DEAL_POINTS, Math.max(0, firstPoints + delta));
}

/** Each team's score for a deal. */
export interface ManilleScores {
  readonly first: number;
  readonly second: number;
}

/** Only the team over 34 scores, its points above 34, doubled without trumps and by each contre; a 34-34 deal scores nothing. */
export function manilleScores(deal: ManilleDeal): ManilleScores {
  const points = Math.max(0, Math.min(DEAL_POINTS, deal.points));
  const gain = Math.abs(points - HALF_POINTS) * (deal.noTrump ? 2 : 1) * CONTRE_FACTOR[deal.contre];
  return points > HALF_POINTS ? { first: gain, second: 0 } : { first: 0, second: gain };
}

/** A line of the count: a card rank, its worth and how many of it there are. */
interface ManilleCount {
  readonly card: string;
  readonly worth: number;
  readonly max: number;
}

/** What a team counts in its tricks: four of each card and eight tricks, 68 in all. */
export const MANILLE_COUNTS = [
  { card: 'tens', worth: 5, max: 4 },
  { card: 'aces', worth: 4, max: 4 },
  { card: 'kings', worth: 3, max: 4 },
  { card: 'queens', worth: 2, max: 4 },
  { card: 'jacks', worth: 1, max: 4 },
  { card: 'tricks', worth: 1, max: 8 },
] as const satisfies readonly ManilleCount[];

/** A line of the count: a card rank that scores, or the tricks taken. */
export type ManilleCard = (typeof MANILLE_COUNTS)[number]['card'];

/** A team's points from the cards and tricks it counted, each count held between 0 and its maximum. */
export function countedPoints(counts: Readonly<Partial<Record<ManilleCard, number>>>): number {
  return MANILLE_COUNTS.reduce((sum, c) => sum + Math.min(c.max, Math.max(0, counts[c.card] ?? 0)) * c.worth, 0);
}
