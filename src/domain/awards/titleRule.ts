import type { ParticipantId } from '@/domain/game/ids';
import { weightedPick } from '@/lib/random';
import type { Band } from './titleBands';
import type { QualifiedTitle, Rarity } from './titleCatalog';
import { RARITIES } from './titleCatalog';
import { TITLE_PLACES } from './titlePlaces';

/**
 * Which title a seat gets (decision 0023): a draw among the titles it meets that suit its band,
 * that no seat drawn before it took and that do not outrank the winner, rarer grades and titles the
 * player has not received lately weighing more. With none left, a seat shares the title of a seat tied
 * with it, and takes the title of the player's previous game only after that.
 */

/** A title a seat meets, with what the player's earlier titles do to its odds. */
export interface Candidate {
  readonly title: QualifiedTitle;
  /** Multiplier from the titles the player received before: 1 for a guest. */
  readonly memory: number;
  /** Whether the player received it in their previous game: drawn only when no other title is left. */
  readonly isRepeat: boolean;
}

/** A seat in final ranking order. */
export interface RankedCandidates {
  readonly participantId: ParticipantId;
  readonly rank: number;
  readonly band: Band;
  readonly candidates: readonly Candidate[];
}

/** The title a seat got. */
export interface ChosenTitle {
  readonly participantId: ParticipantId;
  readonly title: QualifiedTitle;
}

/**
 * The weight of each grade in the draw, tuned on titleOdds.test.ts: a rarer grade is met less often, so
 * each weighs more. The rare stays near the common so that, with performance titles weighing
 * PERFORMANCE_WEIGHT times a place title, the winners still get more commons than rares (decision 0023).
 */
export const GRADE_WEIGHT: Readonly<Record<Rarity, number>> = { common: 1, rare: 1.1, epic: 4, legendary: 10 };

/**
 * How many times a performance title weighs a place title of its grade (rule 1). The highest factor
 * that keeps every place title above the dead floor of titleOdds.test.ts over six corpus seeds with
 * this rare weight: at 10 one dies on one seed (decision 0023).
 */
export const PERFORMANCE_WEIGHT = 8;

const gradeOf = ({ def }: QualifiedTitle): number => RARITIES.indexOf(def.rarity);

/** The chance weight of a candidate in its seat's draw. */
export const weightOf = ({ title, memory }: Candidate): number =>
  GRADE_WEIGHT[title.def.rarity] * memory * (title.def.kind === 'performance' ? PERFORMANCE_WEIGHT : 1);

/**
 * The winners first, their grade setting the cap, then the seats from the last up to the second: the
 * bottom has the fewest titles that suit it, so it is served before the seats above take them.
 * Seats tied on a rank keep their ranking order.
 */
const drawOrder = (seats: readonly RankedCandidates[]): RankedCandidates[] => [
  ...seats.filter((s) => s.rank === 1),
  ...seats.filter((s) => s.rank !== 1).sort((a, b) => b.rank - a.rank),
];

/** The candidates a seat draws among: free titles, then those seats tied with it hold, the player's previous title last. */
function poolOf(free: readonly Candidate[], heldByTied: readonly Candidate[]): readonly Candidate[] {
  const tiers = [free.filter((c) => !c.isRepeat), heldByTied.filter((c) => !c.isRepeat), [...free, ...heldByTied].filter((c) => c.isRepeat)];
  return tiers.find((tier) => tier.length > 0) ?? [];
}

/**
 * One title per seat that has one left, each title given once while another is left: a seat with none
 * left shares a title with the seats tied with it, or takes the one its player received in their
 * previous game, better than no title. No seat below the winner has a grade
 * above the winner's (the lowest of them when the win is shared), whatever the seats between got: so
 * seats tied on a rank share the cap, and a winner left without a title sets none.
 * @param seats - the seats in ranking order
 * @param random - a number in [0, 1) per call: seeded, so a game always gives the same titles
 * @returns the titles in ranking order, whatever the order of the draw
 */
export function chooseTitles(seats: readonly RankedCandidates[], random: () => number): ChosenTitle[] {
  // By title, the rank of the seats holding it: only seats tied on that rank can share it.
  const heldAt = new Map<string, number>();
  let winnerGrade = RARITIES.length - 1;
  const chosen = drawOrder(seats).flatMap(({ participantId, rank, band, candidates }) => {
    const cap = rank === 1 ? RARITIES.length - 1 : winnerGrade;
    const suited = candidates.filter(({ title }) => gradeOf(title) <= cap && TITLE_PLACES[title.def.id].includes(band));
    const pool = poolOf(
      suited.filter(({ title }) => !heldAt.has(title.def.id)),
      suited.filter(({ title }) => heldAt.get(title.def.id) === rank)
    );
    if (pool.length === 0) return [];
    const { title } = weightedPick(pool, weightOf, random);
    heldAt.set(title.def.id, rank);
    if (rank === 1) winnerGrade = Math.min(winnerGrade, gradeOf(title));
    return [{ participantId, title }];
  });
  return seats.flatMap(({ participantId }) => chosen.filter((c) => c.participantId === participantId));
}
