import type { ParticipantId } from '@/domain/game/ids';

/**
 * Matches counted point by point, baby-foot and ping-pong. A match is the list of its points in
 * the order they were won, by participant id; everything else is read from it, so taking a point
 * back is dropping it. Pure functions.
 */

/** Points won by each participant id: goals at baby-foot, the points of a set at ping-pong. */
export type Score = Readonly<Record<ParticipantId, number>>;

/** The match lengths a sheet offers, and the one it starts on. */
export interface MatchLengths {
  readonly choices: readonly number[];
  readonly preset: number;
}

/** The ping-pong match read from its point list. */
export interface PingPongState {
  /** Finished sets, in order. */
  readonly sets: readonly Score[];
  /** The set being played. */
  readonly current: Score;
  /** Who serves the next point. */
  readonly serverId: ParticipantId;
  /** The match winner once they won more than half of `bestOf` sets. */
  readonly winnerId?: ParticipantId;
}

/** A ping-pong match as set up: its two sides, who served first and how many sets it is the best of. */
export interface PingPongMatch {
  readonly ids: readonly [ParticipantId, ParticipantId];
  readonly firstServerId: ParticipantId;
  readonly bestOf: number;
}

/** A match in progress, kept while the sheet is closed: its points, its length and who served first. */
export interface MatchDraft {
  readonly points: readonly ParticipantId[];
  /** Goals to win at baby-foot; sets in the match (best of) at ping-pong. */
  readonly length: number;
  readonly firstServerId?: ParticipantId;
}

/** Sets in a ping-pong match, best of: 3 and 5 at the club, 5 and 7 in ITTF competitions. */
export const PING_PONG_LENGTHS: MatchLengths = { choices: [3, 5, 7], preset: 5 };

/** Goals to win a baby-foot match: 5 is the ITSF rule, 10 and 11 are common at bar tables. */
export const BABYFOOT_LENGTHS: MatchLengths = { choices: [5, 10, 11], preset: 10 };

/** A ping-pong set is won at 11 or more with a two-point lead (ITTF). */
export const SET_POINTS = 11;
/** From 10, the next point can take the set; at 10–10 serves alternate point by point. */
export const SET_POINT_FROM = SET_POINTS - 1;

/** The points of both sides in `score`, in the order of `ids`. */
export function pairOf(score: Score, [a, b]: readonly [ParticipantId, ParticipantId]): readonly [number, number] {
  return [pointsOf(score, a), pointsOf(score, b)];
}

/** The points of `id` in `score`, which holds every side of the match: a missing one is a bug, so it throws. */
function pointsOf(score: Score, id: ParticipantId): number {
  const points = score[id];
  if (points === undefined) throw new Error(`No points for side ${id}`);
  return points;
}

const tally = (points: readonly ParticipantId[], ids: readonly ParticipantId[]): Record<ParticipantId, number> =>
  Object.fromEntries(ids.map((id) => [id, points.filter((p) => p === id).length]));

/** The side with the most points in `score`, none when the best are level. */
export function leaderOf(score: Score, ids: readonly ParticipantId[]): ParticipantId | undefined {
  const best = Math.max(...ids.map((id) => pointsOf(score, id)));
  const leaders = ids.filter((id) => pointsOf(score, id) === best);

  return leaders.length === 1 ? leaders[0] : undefined;
}

/** A match saved as one round: 1 for its winner, 0 for the other sides, 0 for all of them in a draw. */
export function matchScoresOf(ids: readonly ParticipantId[], winnerId: ParticipantId | undefined): Record<ParticipantId, number> {
  return Object.fromEntries(ids.map((id) => [id, id === winnerId ? 1 : 0]));
}

/** Sets a player must win to take a match of `bestOf` sets. */
export function setsToWin(bestOf: number): number {
  return Math.floor(bestOf / 2) + 1;
}

/** The match as played so far. */
export function pingPongState(points: readonly ParticipantId[], match: Readonly<PingPongMatch>): PingPongState {
  const { ids, bestOf } = match;
  const { sets, current } = playedSets(points, ids);
  const winnerId = ids.find((id) => setsWon(sets, ids, id) >= setsToWin(bestOf));
  return { sets, current, serverId: serverOf(current, sets.length, match), ...(winnerId === undefined ? {} : { winnerId }) };
}

/** The match `draft` holds between `ids`, as its points leave it. */
export function pingPongStateOf(draft: Readonly<MatchDraft>, ids: PingPongMatch['ids']): PingPongState {
  return pingPongState(draft.points, { ids, firstServerId: firstServerOf(draft, ids), bestOf: draft.length });
}

/** Who serves first: the side picked, the first one until then. */
export function firstServerOf({ firstServerId }: Readonly<MatchDraft>, [first]: PingPongMatch['ids']): ParticipantId {
  return firstServerId ?? first;
}

/** `draft` with a point more for `sideId`, its first server settled from then on; as it is once the match is won. */
export function withPoint(draft: Readonly<MatchDraft>, sideId: ParticipantId, ids: PingPongMatch['ids']): MatchDraft {
  const { winnerId } = pingPongStateOf(draft, ids);

  return winnerId === undefined ? { ...draft, firstServerId: firstServerOf(draft, ids), points: [...draft.points, sideId] } : draft;
}

/** The finished sets and the one in progress, from the points in the order they were won. */
function playedSets(points: readonly ParticipantId[], ids: readonly [ParticipantId, ParticipantId]): Pick<PingPongState, 'sets' | 'current'> {
  const sets: Score[] = [];
  let set: ParticipantId[] = [];
  for (const p of points) {
    set = [...set, p];
    const played = tally(set, ids);
    if (setWinner(played, ids)) {
      sets.push(played);
      set = [];
    }
  }
  return { sets, current: tally(set, ids) };
}

function setWinner(score: Score, ids: readonly [ParticipantId, ParticipantId]): ParticipantId | undefined {
  const [a, b] = ids;
  const [pointsA, pointsB] = pairOf(score, ids);
  if (pointsA >= SET_POINTS && pointsA - pointsB >= 2) return a;
  if (pointsB >= SET_POINTS && pointsB - pointsA >= 2) return b;
  return undefined;
}

/** Who serves the next point of the set in progress, `setsPlayed` sets in. */
function serverOf(current: Score, setsPlayed: number, { ids, firstServerId }: Readonly<PingPongMatch>): ParticipantId {
  const other = (id: ParticipantId) => (id === ids[0] ? ids[1] : ids[0]);
  // Service (ITTF): two serves each, one each from 10–10; whoever served first in a set receives first in the next.
  const setFirst = setsPlayed % 2 === 0 ? firstServerId : other(firstServerId);
  const [pointsA, pointsB] = pairOf(current, ids);
  const played = pointsA + pointsB;
  const turns = pointsA >= SET_POINT_FROM && pointsB >= SET_POINT_FROM ? played - SET_POINT_FROM : Math.floor(played / 2);
  return turns % 2 === 0 ? setFirst : other(setFirst);
}

/** Sets won by `id`. */
export function setsWon(sets: readonly Score[], ids: readonly [ParticipantId, ParticipantId], id: ParticipantId): number {
  return sets.filter((s) => setWinner(s, ids) === id).length;
}

/** The side ahead in a ping-pong match stopped now: the most sets won, else the most points in the set in progress; none when level. */
export function pingPongLeaderOf(state: PingPongState, ids: readonly [ParticipantId, ParticipantId]): ParticipantId | undefined {
  const sets = Object.fromEntries(ids.map((id) => [id, setsWon(state.sets, ids, id)]));

  return leaderOf(sets, ids) ?? leaderOf(state.current, ids);
}

/** The sets of a ping-pong match stopped now: the finished ones, then the one in progress if a point was played in it. */
export function setsPlayedOf(state: PingPongState, ids: readonly [ParticipantId, ParticipantId]): readonly Score[] {
  const [a, b] = pairOf(state.current, ids);

  return a + b > 0 ? [...state.sets, state.current] : state.sets;
}
