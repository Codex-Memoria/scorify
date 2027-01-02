import type { NameOf } from '@/domain/game/participants';
import { quickSteps, scoreStepOf } from '@/domain/game/scoring';
import type { SeatPair, TeamIndex } from '@/domain/game/seats';
import { seatPair, TEAM_INDEXES } from '@/domain/game/seats';
import { isTeam } from '@/domain/game/teams';
import type { Participant } from '@/domain/game/types';
import type { MANILLE_COUNTS, ManilleCard, ManilleContre } from '@/domain/rulesets/manille/manille';
import { countedPoints, DEAL_POINTS, dealWinner, HALF_POINTS, manilleScores, shiftedPoints } from '@/domain/rulesets/manille/manille';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';

/** What the Manille sheet shows, and what its controls do. */
export interface ManilleSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly validate: () => void;
  readonly noTrump: boolean;
  readonly toggleNoTrump: () => void;
  /** How the deal was doubled; undefined at a table that does not play it. */
  readonly contre: ManilleContre | undefined;
  readonly pickContre: (contre: ManilleContre) => void;
  readonly teams: readonly ManilleTeam[];
  /** The steps of the quick bar, from the game's score step; it always shows, being the entry of a team's total (canChooseQuickButtons). */
  readonly steps: readonly number[];
  /** Moves a team's points by `delta`; the other team has the rest. */
  readonly shiftPoints: (team: TeamIndex, delta: number) => void;
  /** Sets a team's points by its total, or by counting its cards. */
  readonly pickMode: (team: TeamIndex, mode: PointsMode) => void;
  /** Counts `delta` more cards of a kind for a team, within the kind's maximum. */
  readonly stepCard: (team: TeamIndex, kind: ManilleCardKind, delta: number) => void;
  readonly verdict: string;
}

/** A team's points, its score for the deal, and how its points are being set. */
export interface ManilleTeam {
  readonly participant: Participant;
  readonly name: string;
  readonly index: TeamIndex;
  readonly points: number;
  readonly score: number;
  readonly mode: PointsMode;
  /** Neither team counts its cards, so the quick bar sets the points. */
  readonly stepping: boolean;
  readonly counts: Counts;
}

/** A team's points set by their total, or counted from its cards. */
export type PointsMode = 'total' | 'count';

/** A kind of card a team counts, its worth and how many there are. */
export type ManilleCardKind = (typeof MANILLE_COUNTS)[number];

/** The cards a team counted, by kind. */
export type Counts = Readonly<Partial<Record<ManilleCard, number>>>;

/**
 * The Manille sheet of the route's two-team game: each team's points, set or counted, in; both
 * scores out; the unavailable view when the game is gone, over or not seated for two teams.
 */
export function useManilleSheetScreen(): ManilleSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('manille');
  const name = useParticipantName();
  const { drawn: entry, latest, set } = useLatestState<DealEntry>(() => INITIAL_DEAL);
  const teams = game && seatPair(game);
  if (!game || !teams) return unavailableView;

  const change = (next: (now: DealEntry) => DealEntry): void => set(next(latest()));

  const firstTeamPoints = firstPoints(entry);
  const points: readonly [number, number] = [firstTeamPoints, DEAL_POINTS - firstTeamPoints];
  const { noTrump } = entry;
  const result = scoresOf(entry);
  const scores: readonly [number, number] = [result.first, result.second];
  const winnerIndex = dealWinner(firstTeamPoints);
  const winner = winnerIndex === undefined ? undefined : teams[winnerIndex];
  return {
    exits,
    title: tr.manille.title(game.rounds.length + 1),
    saving,
    validate: () => {
      // The deal as it stands at the press, which can come before the last change is drawn.
      const pressed = scoresOf(latest());
      submit({ [teams[0].id]: pressed.first, [teams[1].id]: pressed.second });
    },
    noTrump,
    toggleNoTrump: () => change((now) => ({ ...now, noTrump: !now.noTrump })),
    contre: game.rulesSnapshot.manille?.contre ? entry.contre : undefined,
    pickContre: (contre) => change((now) => ({ ...now, contre })),
    teams: teamsOf({ teams, name, points, scores, counting: entry.counting, counts: entry.counts }),
    steps: quickSteps(scoreStepOf(game.rulesSnapshot)),
    shiftPoints: (team, delta) =>
      change((now) => ({ ...now, first: shiftedPoints(firstPoints(now), team === 0 ? delta : -delta), counting: undefined })),
    pickMode: (team, mode) =>
      change((now) => (mode === 'count' ? { ...now, counting: team } : { ...now, first: firstPoints(now), counting: undefined })),
    stepCard: (team, kind, delta) => change((now) => ({ ...now, counts: { ...now.counts, [team]: withCards(now.counts[team], kind, delta) } })),
    verdict: verdictOf(tr, { winner: winner && { name: name(winner), team: isTeam(winner) }, noTrump, gain: Math.max(result.first, result.second) }),
  };
}

/** How the deal's points are being entered. */
interface PointsEntry {
  /** The first team's points as set by the total or the quick bar; the other team made the rest of the 68. */
  readonly first: number;
  /** The team counting its cards, whose count then sets the points. */
  readonly counting: TeamIndex | undefined;
  /** Each team's count, kept when it goes back to its total so reopening the count loses nothing. */
  readonly counts: Readonly<Record<TeamIndex, Counts>>;
}

/** The deal as entered: its points, whether it was played without trumps, and doubled. */
interface DealEntry extends PointsEntry {
  readonly noTrump: boolean;
  readonly contre: ManilleContre;
}

const INITIAL_DEAL: DealEntry = { first: HALF_POINTS, counting: undefined, counts: { 0: {}, 1: {} }, noTrump: false, contre: 'none' };

/** Both teams, their points and how they are entered. */
interface TeamsInput extends Pick<PointsEntry, 'counting' | 'counts'> {
  readonly teams: SeatPair;
  readonly name: NameOf;
  readonly points: readonly [number, number];
  readonly scores: readonly [number, number];
}

/** Each team as its card shows it: its points and score, and whether it is set or counted. */
function teamsOf({ teams, name, points, scores, counting, counts }: Readonly<TeamsInput>): ManilleTeam[] {
  return TEAM_INDEXES.map((i) => ({
    participant: teams[i],
    name: name(teams[i]),
    index: i,
    points: points[i],
    score: scores[i],
    mode: counting === i ? 'count' : 'total',
    stepping: counting === undefined,
    counts: counts[i],
  }));
}

/** Both teams' scores for the deal. */
function scoresOf(entry: DealEntry): ReturnType<typeof manilleScores> {
  return manilleScores({ points: firstPoints(entry), noTrump: entry.noTrump, contre: entry.contre });
}

/** The first team's points: as set, or from whichever team counts its cards. */
function firstPoints({ first, counting, counts }: Readonly<PointsEntry>): number {
  if (counting === undefined) return first;
  return counting === 0 ? countedPoints(counts[0]) : DEAL_POINTS - countedPoints(counts[1]);
}

/** `counts` with `delta` more cards of a kind, between none and the kind's maximum. */
function withCards(counts: Counts, { card, max }: ManilleCardKind, delta: number): Counts {
  return { ...counts, [card]: Math.min(max, Math.max(0, (counts[card] ?? 0) + delta)) };
}

/** Who won the deal and how much, doubled without trumps, or a drawn deal. */
function verdictOf(
  tr: Dict,
  { winner, noTrump, gain }: Readonly<{ winner: { readonly name: string; readonly team: boolean } | undefined; noTrump: boolean; gain: number }>
): string {
  if (!winner) return tr.manille.drawn;
  const { manille } = tr;
  if (winner.team) return (noTrump ? manille.winsDoubledTeam : manille.winsTeam)(winner.name, gain);
  return (noTrump ? manille.winsDoubled : manille.wins)(winner.name, gain);
}
