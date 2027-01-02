/**
 * Doppelkopf scoring per the tournament rules of the Deutscher Doppelkopf-Verband, section 7:
 * who won and by how much follow from the card points and the announcements. Pure functions.
 */

/** Card points in a deal. */
export const DEAL_POINTS = 240;

/** The two queens of clubs or the soloist, and their opponents. */
export type DoppelkopfSide = 're' | 'kontra';

/** What a side announced at most: each step holds those before it. */
export type DoppelkopfAnnounced = (typeof DOPPELKOPF_ANNOUNCED)[number];

/** Nothing, the side's own name, then holding the other side under 90, 60 or 30 points, or without a trick. */
export const DOPPELKOPF_ANNOUNCED = ['none', 'side', 'no90', 'no60', 'no30', 'schwarz'] as const;

/** How low a side can be held, from under 90 points to no trick at all. */
type Floor = 90 | 60 | 30 | 0;

const FLOORS: readonly Floor[] = [90, 60, 30, 0];
/** What a side must reach to score against each floor the other one announced. */
const ABOVE_FLOOR = 30;
/** The side that announced nothing wins a tie, Kontra when both or neither did. */
const TIE = DEAL_POINTS / 2;

/** One deal as entered. */
export interface DoppelkopfDeal {
  /** Card points of the Re side, 0 to 240; the Kontra side made the rest. */
  readonly rePoints: number;
  /** The side that took every trick. */
  readonly sweep: DoppelkopfSide | 'none';
  readonly announced: Readonly<Record<DoppelkopfSide, DoppelkopfAnnounced>>;
  /** Foxes caught, Charlies and Doppelkopfs of each side, which a solo does not count. */
  readonly extras: Readonly<Record<DoppelkopfSide, number>>;
  /** One player against three. */
  readonly solo: boolean;
  /** A deal of a Bock round, a house rule that counts it twice. */
  readonly bock: boolean;
}

/** What each player of a side scores, and the side that won, none when both failed what they announced. */
export interface DoppelkopfResult {
  readonly re: number;
  readonly kontra: number;
  readonly winner: DoppelkopfSide | undefined;
}

/** A deal's score for each player of both sides, whose sum over the table is always 0: a soloist scores for three. */
export function doppelkopfScore(deal: DoppelkopfDeal): DoppelkopfResult {
  const winner = winnerOf(deal);
  const value = (dealValue(deal, winner) + extrasOf(deal, winner)) * (deal.bock ? 2 : 1);

  return { re: deal.solo ? 3 * value : value, kontra: value === 0 ? 0 : -value, winner };
}

function winnerOf(deal: DoppelkopfDeal): DoppelkopfSide | undefined {
  if (reachesGoal(deal, 're')) return 're';

  return reachesGoal(deal, 'kontra') ? 'kontra' : undefined;
}

/** A side's goal is the floor it announced; else to stay above the one announced against it; else half the points (7.1). */
function reachesGoal(deal: DoppelkopfDeal, side: DoppelkopfSide): boolean {
  const own = announcedFloors(deal, side).at(-1);
  if (own !== undefined) return isHeldUnder(deal, otherSide(side), own);
  const against = announcedFloors(deal, otherSide(side)).at(-1);
  if (against !== undefined) return !isHeldUnder(deal, side, against);
  const points = pointsOf(deal, side);

  return points === TIE ? winsTie(deal.announced, side) : points > TIE;
}

/** Kontra wins 120 to 120, unless it was the only one to announce its name. */
function winsTie({ re, kontra }: DoppelkopfDeal['announced'], side: DoppelkopfSide): boolean {
  const reWins = re === 'none' && kontra !== 'none';

  return (side === 're') === reWins;
}

/** The deal's value for the Re side before extras: everything goes to the winner, or to whoever earned it when nobody won (7.1.3, 7.2.2). */
function dealValue(deal: DoppelkopfDeal, winner: DoppelkopfSide | undefined): number {
  const re = earnedPoints(deal, 're');
  const kontra = earnedPoints(deal, 'kontra');
  if (winner === undefined) return re - kontra;
  const value = 1 + announcedPoints(deal, 're') + announcedPoints(deal, 'kontra') + re + kontra;

  return winner === 're' ? value : -value;
}

/** One point per floor the other side stayed under, and per announced floor this side rose well above. */
function earnedPoints(deal: DoppelkopfDeal, side: DoppelkopfSide): number {
  const held = FLOORS.filter((floor) => isHeldUnder(deal, otherSide(side), floor));
  const defied = announcedFloors(deal, otherSide(side)).filter((floor) => pointsOf(deal, side) >= floor + ABOVE_FLOOR);

  return held.length + defied.length;
}

/** Two points for a side's name, one for each floor it announced. */
function announcedPoints({ announced }: DoppelkopfDeal, side: DoppelkopfSide): number {
  const steps = DOPPELKOPF_ANNOUNCED.indexOf(announced[side]);

  return steps === 0 ? 0 : steps + 1;
}

/** The extras for the Re side, a win of Kontra against the queens of clubs included; a solo has none (7.2.3, 7.2.4). */
function extrasOf({ extras, solo }: DoppelkopfDeal, winner: DoppelkopfSide | undefined): number {
  if (solo) return 0;

  return extras.re - extras.kontra - (winner === 'kontra' ? 1 : 0);
}

/** The floors a side announced, the lowest last. */
function announcedFloors({ announced }: DoppelkopfDeal, side: DoppelkopfSide): readonly Floor[] {
  return FLOORS.slice(0, Math.max(0, DOPPELKOPF_ANNOUNCED.indexOf(announced[side]) - 1));
}

/** Whether a side ended under `floor` points; under 0 means without a trick, as a trick can hold no point. */
function isHeldUnder(deal: DoppelkopfDeal, side: DoppelkopfSide, floor: Floor): boolean {
  return floor === 0 ? deal.sweep === otherSide(side) : pointsOf(deal, side) < floor;
}

function pointsOf({ rePoints, sweep }: DoppelkopfDeal, side: DoppelkopfSide): number {
  if (sweep !== 'none') return sweep === side ? DEAL_POINTS : 0;

  return side === 're' ? rePoints : DEAL_POINTS - rePoints;
}

function otherSide(side: DoppelkopfSide): DoppelkopfSide {
  return side === 're' ? 'kontra' : 're';
}
