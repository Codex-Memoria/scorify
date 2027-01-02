import type { ParticipantId } from '@/domain/game/ids';
import type { GameRound, YamsBox, YamsEntry } from '@/domain/game/types';
import { entriesOf, keysOf } from '@/lib/records';

/**
 * Yams (Yahtzee) sheet, per the Hasbro rules, the joker's forced boxes left to the
 * players. Pure functions: the boxes a player filled in earlier turns and this
 * turn's entry in, this turn's score out.
 */

/** A sheet's upper section, upper bonus and grand total. */
export interface SheetTotal {
  readonly upper: number;
  /** 35 once the upper section reaches 63, else 0. */
  readonly bonus: number;
  /** 100 for each Yams after the one that fills its box. */
  readonly extraYams: number;
  readonly total: number;
}

/** A face of a die, 1 to 6. */
export type DieFace = (typeof FACES)[keyof typeof FACES];

const FACES = { ones: 1, twos: 2, threes: 3, fours: 4, fives: 5, sixes: 6 } as const;
/** The upper section: one box per face, ones to sixes. */
export const UPPER_BOXES: readonly (keyof typeof FACES)[] = keysOf(FACES);
/** Every box in sheet order, as a record so the compiler rejects a box left out. */
const BOXES: Readonly<Record<YamsBox, true>> = {
  ones: true,
  twos: true,
  threes: true,
  fours: true,
  fives: true,
  sixes: true,
  threeKind: true,
  fourKind: true,
  fullHouse: true,
  smallStraight: true,
  largeStraight: true,
  yams: true,
  chance: true,
};
/** Every box of the sheet, upper section first. */
export const YAMS_BOXES: readonly YamsBox[] = keysOf(BOXES);

/** The lower section, after the upper bonus: the combinations and the chance. */
export const LOWER_BOXES: readonly YamsBox[] = YAMS_BOXES.slice(UPPER_BOXES.length);

/** Whether `value` names a box of the sheet. */
export const isYamsBox = (value: unknown): value is YamsBox => typeof value === 'string' && Object.hasOwn(BOXES, value);

/** The upper section total that earns the 35-point bonus. */
export const UPPER_BONUS_THRESHOLD = 63;
const UPPER_BONUS = 35;
const EXTRA_YAMS_BONUS = 100;
const YAMS_POINTS = 50;
const FIXED: Partial<Record<YamsBox, number>> = { fullHouse: 25, smallStraight: 30, largeStraight: 40, yams: YAMS_POINTS };
/** Five dice add up to 5 at least and 30 at most. */
const DICE_SUMS = Array.from({ length: 26 }, (_, i) => i + 5);

const isUpper = (box: YamsBox): box is keyof typeof FACES => box in FACES;

/** The die face an upper box counts, none for a box of the lower section. */
export function dieFaceOf(box: YamsBox): DieFace | undefined {
  return isUpper(box) ? FACES[box] : undefined;
}

/** What a box can hold, 0 (crossed out) first: a count of dice times the face, a fixed value or a sum of five dice. */
export function boxValues(box: YamsBox): number[] {
  if (isUpper(box)) return [0, 1, 2, 3, 4, 5].map((dice) => dice * FACES[box]);
  const fixed = FIXED[box];
  return fixed === undefined ? [0, ...DICE_SUMS] : [0, fixed];
}

/** The boxes a participant has filled in the rounds played, with their points. */
export function filledBoxes(rounds: readonly GameRound[], participantId: ParticipantId): Map<YamsBox, number> {
  const filled = new Map<YamsBox, number>();
  for (const round of rounds) {
    const entry = round.yams?.[participantId];
    if (entry) filled.set(entry.box, entry.points);
  }
  return filled;
}

/** This turn's score: the box's points, the upper bonus on the turn it is reached, and the bonus of one more Yams. */
export function turnScore(filled: ReadonlyMap<YamsBox, number>, entry: YamsEntry): number {
  return entry.points + (reachesUpperBonus(filled, entry) ? UPPER_BONUS : 0) + extraYamsPoints(filled, entry);
}

/** Whether this turn brings the upper section to 63. */
export function reachesUpperBonus(filled: ReadonlyMap<YamsBox, number>, { box, points }: YamsEntry): boolean {
  const before = upperTotal(filled);

  return isUpper(box) && before < UPPER_BONUS_THRESHOLD && before + points >= UPPER_BONUS_THRESHOLD;
}

/** Whether one more Yams would earn its bonus: the Yams box holds 50, not a cross. */
export function canHaveExtraYams(filled: ReadonlyMap<YamsBox, number>): boolean {
  return filled.get('yams') === YAMS_POINTS;
}

/** The 100 of one more Yams, none once the turn that filled the Yams box is deleted. */
function extraYamsPoints(filled: ReadonlyMap<YamsBox, number>, entry: YamsEntry | undefined): number {
  return entry?.isExtraYams && canHaveExtraYams(filled) ? EXTRA_YAMS_BONUS : 0;
}

/** What a participant's Yams after the first have earned in the rounds played. */
export function extraYamsTotal(rounds: readonly GameRound[], participantId: ParticipantId): number {
  const filled = new Map<YamsBox, number>();
  let total = 0;
  for (const round of rounds) {
    const entry = round.yams?.[participantId];
    if (!entry) continue;
    total += extraYamsPoints(filled, entry);
    filled.set(entry.box, entry.points);
  }

  return total;
}

function upperTotal(filled: ReadonlyMap<YamsBox, number>): number {
  return UPPER_BOXES.reduce((sum, box) => sum + (filled.get(box) ?? 0), 0);
}

/** Whether the free upper boxes, at five dice each, can no longer bring the section to 63; `entry` is this turn's box. */
export function isUpperBonusLost(filled: ReadonlyMap<YamsBox, number>, entry?: YamsEntry): boolean {
  const written = entry ? new Map(filled).set(entry.box, entry.points) : filled;
  const free = UPPER_BOXES.filter((box) => !written.has(box));
  const reachable = free.reduce((sum, box) => sum + Math.max(...boxValues(box)), upperTotal(written));
  return reachable < UPPER_BONUS_THRESHOLD;
}

/**
 * The rounds with each turn scored again from the boxes filled before it: deleting a turn frees its
 * box and moves the upper bonus to the turn that now reaches 63.
 */
export function replayYamsRounds(rounds: readonly GameRound[]): GameRound[] {
  const filled = new Map<ParticipantId, Map<YamsBox, number>>();
  return rounds.map((round) => {
    if (!round.yams) return round;
    const scores = { ...round.scores };
    for (const [seatId, entry] of entriesOf(round.yams)) {
      const boxes = filled.get(seatId) ?? new Map<YamsBox, number>();
      scores[seatId] = turnScore(boxes, entry);
      boxes.set(entry.box, entry.points);
      filled.set(seatId, boxes);
    }
    return { ...round, scores };
  });
}

/** Whether the entry can be written: a free box, a value it can hold, and one more Yams only over a first. */
function canWrite(filled: ReadonlyMap<YamsBox, number>, entry: YamsEntry): boolean {
  return !filled.has(entry.box) && boxValues(entry.box).includes(entry.points) && (!entry.isExtraYams || canHaveExtraYams(filled));
}

/** Throws unless each seat's entry fits its sheet: the sheet offers only free boxes and the values they hold, so another is a bug. */
export function assertWritable(rounds: readonly GameRound[], entries: Readonly<Record<ParticipantId, YamsEntry>>): void {
  for (const [seatId, entry] of entriesOf(entries)) {
    // The value stays out of the message: the error log never holds a score.
    if (!canWrite(filledBoxes(rounds, seatId), entry)) throw new Error(`Yams box ${entry.box} of seat ${seatId} refused`);
  }
}

/** A sheet's upper section, its bonuses and grand total, `extraYams` being what its Yams after the first have earned. */
export function sheetTotal(filled: ReadonlyMap<YamsBox, number>, extraYams = 0): SheetTotal {
  const upper = upperTotal(filled);
  const bonus = upper >= UPPER_BONUS_THRESHOLD ? UPPER_BONUS : 0;
  const lower = LOWER_BOXES.reduce((sum, box) => sum + (filled.get(box) ?? 0), 0);
  return { upper, bonus, extraYams, total: upper + bonus + extraYams + lower };
}

/** The sheet's totals with this turn's box written, once there is one. */
export function sheetTotalWith(filled: ReadonlyMap<YamsBox, number>, entry: YamsEntry | undefined, extraYams = 0): SheetTotal {
  if (!entry) return sheetTotal(filled, extraYams);
  return sheetTotal(new Map(filled).set(entry.box, entry.points), extraYams + extraYamsPoints(filled, entry));
}
