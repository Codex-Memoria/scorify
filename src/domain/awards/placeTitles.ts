import type { PlaceRule } from './titlePlacing';
import type { Rarity } from './titleCatalog';

/**
 * The place titles (decision 0023): the generic titles of a place, given for where the seat finished
 * and nothing else. Their bands are in TITLE_PLACES, like every title's. A performance title, which
 * tells what the seat did, weighs PERFORMANCE_WEIGHT times a place title of its grade in the same draw (titleRule.ts).
 */

/** A place title: its grade and what its place asks besides the band. */
interface PlaceTitle {
  readonly rarity: Rarity;
  readonly rule: PlaceRule;
}

const common = (rule: PlaceRule = {}) => ({ rarity: 'common', rule }) as const satisfies PlaceTitle;

/** Every place title, by id; `as const` so the ids make part of TitleId. */
export const PLACE_TITLES = {
  champion: common({ isAlone: true }),
  sharedCrown: common({ isAlone: false }),
  silver: common({ rank: 2 }),
  bronze: common({ rank: 3, minSeats: 4 }),
  // The seat alone at the foot, from four seats: at two or three the last is nearly every other seat.
  woodenSpoon: common({ minSeats: 4, isAlone: true }),
  middle: common(),
  bareMinimum: common(),
  minimumService: common(),
  inTheRanks: common(),
  forgettablePerformance: common(),
  neitherNor: common(),
  goodEnoughForNow: common(),
  podiumOverrated: common(),
  suspenseElsewhere: common(),
  couldDoBetter: common(),
  nextTime: common(),
  keepHope: common(),
  maybeTomorrow: common(),
  badLuck: common(),
  badBreak: common(),
  wheelStuck: common(),
  hardBlow: common(),
  ouch: common(),
  oops: common(),
  tissues: common(),
  takingPart: common(),
  noticedParticipation: common(),
  thanksForPlaying: common(),
  effortCounts: common(),
  rankingForgetsNoOne: common(),
  comebackWaits: common({ without: 'comeback' }),
  honourSaved: common(),
  phewNotLast: common({ minSeats: 3, isAboveLast: true }),
  worseThanThat: common({ minSeats: 3, isAboveLast: true }),
  lastPlace: common(),
  shipwreck: common(),
  gameOver: common(),
  flop: common(),
  missionImpossible: common(),
  talentOnHoliday: common(),
  artOfDefeat: common(),
  rulesProblem: common(),
  nothingToSee: common(),
  lostForWords: common(),
  noTitleAtThisLevel: common(),
  nothingLeftToDo: common(),
  letsNotTalkAboutIt: common(),
  noComment: common(),
  textbookCase: common(),
  outOfCategory: common(),
  noJudging: common(),
  peculiarPerformance: common(),
} as const satisfies Readonly<Record<string, PlaceTitle>>;

/** Identifies one of the place titles. */
export type PlaceTitleId = keyof typeof PLACE_TITLES;
