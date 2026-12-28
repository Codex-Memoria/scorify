import { isFinishOrder } from '@/domain/game/counting';
import type { LeadGap, RankingEntry } from '@/domain/game/scoring';
import { leadGap } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import type { MedalColors, StageColors } from '@/theme/theme.types';

/** A place on the podium: 0 for the winner, then the second and the third. */
export type Place = 0 | 1 | 2;

/** One value for each place on the podium, the winner's first. */
export type PerPlace<T> = readonly [first: T, second: T, third: T];

/** A seat of the ranking with its gap to the first place, as the podium shows it. */
export interface PodiumEntry {
  readonly row: RankingEntry;
  /** « 6 pts derrière », or the sole leader's lead; none for places shared at the top. */
  readonly gap: string | undefined;
  /** Whether the step writes the seat's total under its place; a finish order's place already says it. */
  readonly showsTotal: boolean;
}

/** Places on the podium's steps; the ranking list under it holds every seat. */
export const PODIUM_PLACES = 3;

/** The places left to right on the podium's steps: the second, the winner, then the third. */
export const PODIUM_SLOT_ORDER: readonly Place[] = [1, 0, 2];

/** The fill of each step on the stage: the winner's is tinted by its metal, the others stay translucent white. */
export const STEP_FILLS: PerPlace<string | undefined> = [undefined, 'rgba(255,255,255,0.10)', 'rgba(255,255,255,0.06)'];

/** Whether a podium of `seatCount` seats keeps its third step as an empty one (decision 0027): a lone seat leaves the slots clear. */
export function hasEmptyStep(seatCount: number): boolean {
  return seatCount === 2;
}

/** The step a rank stands on, whatever its slot: tied winners both stand on the first step, and every rank from the third on on the third. */
export function placeOfRank(rank: number): Place {
  if (rank === 1) return 0;
  if (rank === 2) return 1;
  return 2;
}

/** The metal of a place on a stage: gold (the highlight) for the first, then silver and bronze. */
export function medalOf(stage: StageColors, place: Place): string {
  return medalIn({ gold: stage.highlight, silver: stage.silver, bronze: stage.bronze }, place);
}

/** The metal of a place among `medals`: gold for the first, then silver and bronze. */
export function medalIn(medals: MedalColors, place: Place): string {
  const metals: PerPlace<string> = [medals.gold, medals.silver, medals.bronze];
  return metals[place];
}

/** The ranking as the podium shows it: each seat with its gap to the first place. */
export function podiumEntries(tr: Dict, rows: readonly RankingEntry[], rules: Readonly<Pick<Rules, 'calculator' | 'winCondition'>>): PodiumEntry[] {
  const showsTotal = podiumShowsTotal(rules);
  return rows.map((row) => ({ row, gap: leadGapLabel(tr, leadGap(rows, row, rules)), showsTotal }));
}

/**
 * Whether the steps of a podium on screen write the total under the place. A finish order's steps write
 * the place alone: its points are the seats less the place, which reads as the place twice. The shared
 * picture has its own rule (shareWritesPointsUnit).
 */
function podiumShowsTotal(rules: Readonly<Pick<Rules, 'calculator'>>): boolean {
  return !isFinishOrder(rules);
}

/** A seat's gap to the first place, « 6 pts derrière », or the sole leader's lead; none when shared at the top. */
function leadGapLabel(tr: Dict, gap: LeadGap | undefined): string | undefined {
  if (!gap) return undefined;
  return gap.side === 'ahead' ? tr.game.ahead(gap.points) : tr.game.behind(gap.points);
}
