import type { Band } from './titleBands';
import { BANDS } from './titleBands';
import type { TitleId } from './titleCatalog';

const ANY = BANDS;
/** Every place but the last, for titles whose condition needs a seat behind. */
const ANY_BUT_LAST: readonly Band[] = ['winner', 'podium', 'middle', 'bottom'];
const WINNER: readonly Band[] = ['winner'];
/**
 * Every place but the winner's: what a winner cannot be told. `almost` reads it too, its own condition
 * (finalRank >= PODIUM_RANKS) leaving the 2nd out.
 */
const BEHIND: readonly Band[] = ['podium', 'middle', 'bottom', 'last'];
/** The second place, which is the last at a table of two: it keeps the titles of the 2nd there. */
const SECOND: readonly Band[] = ['podium', 'last'];
const TOP: readonly Band[] = ['winner', 'podium'];
const PODIUM: readonly Band[] = ['podium'];
const MIDDLE: readonly Band[] = ['middle'];
/** Below the podium, where a seat can finish fourth, tied for the last place included. */
const OFF_PODIUM: readonly Band[] = ['middle', 'bottom', 'last'];
const BOTTOM: readonly Band[] = ['bottom'];
/** The last place, for titles whose condition needs the seat alone at the foot, and the most mocking ones (rule 3). */
const LAST: readonly Band[] = ['last'];
/** The seats that lose, the last excluded, from the podium down. */
const NOT_LAST: readonly Band[] = ['podium', 'middle', 'bottom'];
/** The seats in the lower half, the last included. */
const BOTTOM_AND_LAST: readonly Band[] = ['bottom', 'last'];
/** The seats between the podium and the last. */
const MIDDLE_AND_BOTTOM: readonly Band[] = ['middle', 'bottom'];

/**
 * The places each title suits (decision 0023): a seat only receives titles whose places include
 * its band. Typed on every id, so a new title cannot ship without them.
 */
export const TITLE_PLACES: Readonly<Record<TitleId, readonly Band[]>> = {
  otherDimension: WINNER,
  dynasty: WINNER,
  winningRun: WINNER,
  finallyWon: WINNER,
  champagne: WINNER,
  revenge: WINNER,
  blackCat: BEHIND,
  nemesis: ANY_BUT_LAST,
  chocolateMedal: OFF_PODIUM,
  backToBack: WINNER,
  perfectGame: WINNER,
  miracle: WINNER,
  sleeper: WINNER,
  beginnersLuck: WINNER,
  perfectTie: WINNER,
  comeback: WINNER,
  unstoppable: ANY,
  merciless: WINNER,
  bullseye: ANY,
  freefall: LAST,
  wireToWire: WINNER,
  photoFinish: WINNER,
  crushing: WINNER,
  lastGasp: WINNER,
  hotStreak: ANY,
  heartbreak: SECOND,
  nailBiter: WINNER,
  kingOfTheHill: ANY,
  lateSurge: ANY,
  underdog: WINNER,
  redemption: WINNER,
  twins: BEHIND,
  redLantern: LAST,
  fadeOut: BEHIND,
  rollerCoaster: ANY,
  bigJump: ANY,
  neckAndNeck: WINNER,
  rightHand: SECOND,
  personalBest: ANY,
  stairs: WINNER,
  backInBusiness: WINNER,
  bestRound: ANY,
  worstRound: BEHIND,
  inTheRed: ANY,
  metronome: ANY,
  blank: BEHIND,
  diesel: ANY,
  climber: ANY,
  slide: BEHIND,
  fireworks: ANY,
  invisible: BEHIND,
  neverLast: NOT_LAST,
  inTheShadow: SECOND,
  closer: ANY,
  comfortable: WINNER,
  guestStar: WINNER,
  veteran: ANY,
  podiumRegular: TOP,
  fallenKing: LAST,
  debut: ANY,
  champion: WINNER,
  silver: SECOND,
  bronze: PODIUM,
  sharedCrown: WINNER,
  middle: MIDDLE,
  woodenSpoon: LAST,
  whatPodium: OFF_PODIUM,
  alwaysAverage: MIDDLE,
  allThatForThis: OFF_PODIUM,
  zeroPoints: BOTTOM_AND_LAST,
  bigDive: LAST,
  lostFromSight: LAST,
  littleMiracle: MIDDLE_AND_BOTTOM,
  stillStanding: MIDDLE_AND_BOTTOM,
  almost: BEHIND,
  bareMinimum: MIDDLE,
  minimumService: MIDDLE,
  inTheRanks: MIDDLE,
  forgettablePerformance: MIDDLE,
  neitherNor: MIDDLE,
  goodEnoughForNow: MIDDLE,
  podiumOverrated: MIDDLE,
  suspenseElsewhere: MIDDLE,
  couldDoBetter: MIDDLE,
  nextTime: BOTTOM,
  keepHope: BOTTOM,
  maybeTomorrow: BOTTOM,
  badLuck: BOTTOM,
  badBreak: BOTTOM,
  wheelStuck: BOTTOM,
  hardBlow: BOTTOM,
  ouch: BOTTOM,
  oops: BOTTOM,
  tissues: BOTTOM,
  takingPart: BOTTOM,
  noticedParticipation: BOTTOM,
  thanksForPlaying: BOTTOM,
  effortCounts: BOTTOM,
  rankingForgetsNoOne: BOTTOM,
  comebackWaits: BOTTOM,
  honourSaved: BOTTOM,
  phewNotLast: NOT_LAST,
  worseThanThat: NOT_LAST,
  lastPlace: LAST,
  shipwreck: LAST,
  gameOver: LAST,
  flop: LAST,
  missionImpossible: LAST,
  talentOnHoliday: LAST,
  artOfDefeat: LAST,
  rulesProblem: LAST,
  nothingToSee: LAST,
  lostForWords: LAST,
  noTitleAtThisLevel: LAST,
  nothingLeftToDo: LAST,
  letsNotTalkAboutIt: LAST,
  noComment: LAST,
  textbookCase: LAST,
  outOfCategory: LAST,
  noJudging: LAST,
  peculiarPerformance: LAST,
};
