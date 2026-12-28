import { yams } from '@/catalog/games/yams.game';
import type { ParticipantId } from '@/domain/game/ids';
import type { GameRound, YamsBox, YamsEntry } from '@/domain/game/types';
import { filledBoxes, turnScore, UPPER_BOXES, YAMS_BOXES } from '@/domain/rulesets/yams/yams';
import type { BotGame, BotSeat, Random } from './botKit';
import { whole } from './botKit';

/**
 * Yams bots: five real dice, three rolls, the dice kept toward the best open box, then the box that
 * scores most against its usual value. The app has no dice-to-points function, so the box scoring is
 * here; the turn's score and the upper bonus are the app's own `turnScore`.
 */

type Dice = readonly number[];

const ROLLS = 3;
const DICE = 5;
/** A careless bot keeps a random subset of its dice this often at skill 0. */
const WRONG_KEEP_AT_SKILL_0 = 0.6;
/** A careless bot fills a random box this often at skill 0. */
const WRONG_BOX_AT_SKILL_0 = 0.2;

/** What a box usually ends up holding: three dice of the face for the upper section, the sheet's habits below. */
const USUAL: Readonly<Record<YamsBox, number>> = {
  ones: 3,
  twos: 6,
  threes: 9,
  fours: 12,
  fives: 15,
  sixes: 18,
  threeKind: 20,
  fourKind: 13,
  fullHouse: 20,
  smallStraight: 25,
  largeStraight: 25,
  yams: 10,
  chance: 22,
};

/** The face an upper box counts, 0 for a lower box. */
const faceOf = (box: YamsBox): number => UPPER_BOXES.findIndex((upper) => upper === box) + 1;
const sum = (dice: Dice): number => dice.reduce((total, die) => total + die, 0);

/** How many dice show each face, index 1 to 6. */
function tally(dice: Dice): number[] {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const die of dice) counts[die] = (counts[die] ?? 0) + 1;
  return counts;
}

/** The face shown most often, the highest on a tie, with how many dice show it. */
function mostCommon(dice: Dice): { readonly face: number; readonly count: number } {
  const counts = tally(dice);
  let face = 1;
  for (let f = 2; f <= 6; f++) if ((counts[f] ?? 0) >= (counts[face] ?? 0)) face = f;
  return { face, count: counts[face] ?? 0 };
}

/** The faces of the longest run of consecutive values, the highest run on a tie. */
function longestRun(dice: Dice): number[] {
  const counts = tally(dice);
  let best: number[] = [];
  let run: number[] = [];
  for (let face = 1; face <= 6; face++) {
    run = (counts[face] ?? 0) > 0 ? [...run, face] : [];
    if (run.length >= best.length) best = run;
  }
  return best;
}

/** What `dice` write in `box`: the sheet's own values (counts times the face, 25, 30, 40, 50, sums). */
function boxScore(box: YamsBox, dice: Dice): number {
  const { count } = mostCommon(dice);
  const counts = tally(dice);
  const run = longestRun(dice).length;
  switch (box) {
    case 'threeKind':
      return count >= 3 ? sum(dice) : 0;
    case 'fourKind':
      return count >= 4 ? sum(dice) : 0;
    case 'fullHouse':
      return counts.includes(3) && counts.includes(2) ? 25 : 0;
    case 'smallStraight':
      return run >= 4 ? 30 : 0;
    case 'largeStraight':
      return run >= 5 ? 40 : 0;
    case 'yams':
      return count === DICE ? 50 : 0;
    case 'chance':
      return sum(dice);
    case 'ones':
    case 'twos':
    case 'threes':
    case 'fours':
    case 'fives':
    case 'sixes':
      return (counts[faceOf(box)] ?? 0) * faceOf(box);
  }
}

/** The boxes worth aiming at for these dice, best first; the open ones among them are tried in order. */
function preferences(dice: Dice): readonly YamsBox[] {
  const { face, count } = mostCommon(dice);
  const upper = UPPER_BOXES[face - 1] as YamsBox;
  const highUpper: readonly YamsBox[] = face >= 4 ? [upper] : [];
  const run = longestRun(dice).length;
  if (run >= 4) return ['largeStraight', 'smallStraight'];
  if (count >= 4) return ['yams', 'fourKind', upper, 'threeKind', 'chance'];
  if (count === 3) return [...highUpper, 'fourKind', 'yams', upper, 'threeKind', 'fullHouse', 'chance'];
  if (count === 2) return [...highUpper, 'threeKind', upper, 'fourKind', 'yams', 'fullHouse', 'chance'];
  if (run === 3) return ['smallStraight', 'largeStraight', 'chance'];
  return ['sixes', 'fives', 'chance', 'fours'];
}

/** The open box to aim at: the first preference still free, else the free box usually worth most. */
function target(dice: Dice, open: readonly YamsBox[]): YamsBox {
  const aimed = preferences(dice).find((box) => open.includes(box));
  return aimed ?? [...open].sort((a, b) => USUAL[b] - USUAL[a])[0] ?? 'chance';
}

/** Which dice to keep to head for `box`. */
function keepToward(box: YamsBox, dice: Dice): boolean[] {
  const { face } = mostCommon(dice);
  if (box === 'threeKind' || box === 'fourKind' || box === 'yams') return dice.map((die) => die === face);
  if (box === 'chance') return dice.map((die) => die >= 4);
  if (box === 'smallStraight' || box === 'largeStraight') {
    const wanted = new Set(longestRun(dice));
    return dice.map((die) => wanted.delete(die));
  }
  if (box === 'fullHouse') {
    const counts = tally(dice);
    const kept = [0, 0, 0, 0, 0, 0, 0];
    return dice.map((die) => {
      kept[die] = (kept[die] ?? 0) + 1;
      return (counts[die] ?? 0) >= 2 && (kept[die] ?? 0) <= 3;
    });
  }
  return dice.map((die) => die === faceOf(box));
}

/** Whether the dice already hold what the box is after, so a further roll can only lose it. */
const settled = (box: YamsBox, dice: Dice): boolean =>
  (box === 'yams' || box === 'fullHouse' || box === 'smallStraight' || box === 'largeStraight') && boxScore(box, dice) > 0;

/** The dice of one turn: up to three rolls, keeping dice toward the best open box in between. */
function playTurn(random: Random, skill: number, open: readonly YamsBox[]): Dice {
  const roll = (): number => 1 + whole(random, 5);
  let dice: Dice = Array.from({ length: DICE }, roll);
  for (let rolled = 1; rolled < ROLLS; rolled++) {
    const aim = target(dice, open);
    if (settled(aim, dice)) break;
    const careless = random() < (1 - skill) * WRONG_KEEP_AT_SKILL_0;
    const keep = careless ? dice.map(() => random() < 0.5) : keepToward(aim, dice);
    dice = dice.map((die, i) => (keep[i] ? die : roll()));
  }
  return dice;
}

/** The box to write: the one scoring most above its usual value, a random free one for a careless bot. */
function boxFor(random: Random, skill: number, dice: Dice, open: readonly YamsBox[]): YamsBox {
  if (random() < (1 - skill) * WRONG_BOX_AT_SKILL_0) return open[whole(random, open.length - 1)] ?? 'chance';
  const gain = (box: YamsBox): number => boxScore(box, dice) - USUAL[box];
  return [...open].sort((a, b) => gain(b) - gain(a) || USUAL[a] - USUAL[b])[0] ?? 'chance';
}

function playRound(random: Random, seats: readonly BotSeat[], played: readonly GameRound[]): GameRound {
  const scores: Record<ParticipantId, number> = {};
  const record: Record<ParticipantId, YamsEntry> = {};
  for (const seat of seats) {
    const filled = filledBoxes(played, seat.id);
    const open = YAMS_BOXES.filter((box) => !filled.has(box));
    const dice = playTurn(random, seat.skill, open);
    const box = boxFor(random, seat.skill, dice, open);
    const entry: YamsEntry = { box, points: boxScore(box, dice) };
    record[seat.id] = entry;
    scores[seat.id] = turnScore(filled, entry);
  }
  return { index: played.length + 1, scores, yams: record };
}

/** Tables of 2 to 6 seats, as the analysis brief sets them; the catalogue allows 8. */
const TABLE_SIZES = [2, 6] as const;

/** The Yams catalogue game: 13 turns, one box filled per seat each turn. */
export const yamsBot: BotGame = { id: 'yams', rules: yams.rules, sizes: TABLE_SIZES, playRound };
