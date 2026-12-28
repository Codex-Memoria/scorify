import type { EpochMs } from '@/lib/epoch';
import type { RankingEntry } from '@/domain/game/scoring';
import { rankingOf } from '@/domain/game/scoring';
import { playerIdsOf } from '@/domain/game/teams';
import { playedGameKey } from '@/domain/game/playedGameKey';
import type { ParticipantId, PlayerId } from '@/domain/game/ids';
import type { FinishedGame, Participant } from '@/domain/game/types';
import type { PastResult, Scored, Timeline } from './titleCatalog';

/** What players did in earlier games, which some titles read: a streak, a rematch, a title held before. */

/** By seat, its player's earlier games, newest first. */
export type Past = Timeline['past'];

/** Games gone through in the order they ended, and by player what they did in them. */
export interface ResultLog {
  /**
   * By seat, what its player did in the games recorded so far that ended strictly before `game`,
   * newest first. A list is the log's own unless a tied game precedes it, when it is a slice: read it
   * before the next game is recorded.
   */
  pastOf(game: FinishedGame): Past;
  /** Adds `game`, which ends no earlier than any game recorded before it. */
  record(game: FinishedGame): void;
}

/** Each finished game's result for every player who sat in it, worked out once per game object. */
const results = new WeakMap<FinishedGame, ReadonlyMap<PlayerId, PastResult>>();

/** By seat, what its player did in the games of `history` finished before this one, in the order of `history` (callers pass it newest first). */
export function pastResults(game: Scored, history: readonly FinishedGame[]): Past {
  const before = history.filter((g) => g.id !== game.id && (game.endedAt === undefined || g.endedAt < game.endedAt)).map(resultsOf);
  const past = new Map<ParticipantId, PastResult[]>();
  for (const seat of game.participants) {
    const playerId = seat.playerId;
    if (playerId)
      past.set(
        seat.id,
        before.flatMap((byPlayer) => byPlayer.get(playerId) ?? [])
      );
  }
  return past;
}

/** What a finished game says about each of its registered players, by player id; a team's result is its members'. */
function resultsOf(game: FinishedGame): ReadonlyMap<PlayerId, PastResult> {
  const known = results.get(game);
  if (known) return known;
  // A game finished before its first round ranks everyone first: it tells nothing of who won.
  if (game.rounds.length === 0) return new Map();
  const rows = rankingOf(game);
  const rowOf = new Map(rows.map((r) => [r.participant.id, r]));
  const lastRank = Math.max(...rows.map((r) => r.rank));
  const byPlayer = new Map<PlayerId, PastResult>();
  // Filled below, then shared by every result of the game: a player's rank is the first seat's they sat in.
  const ranks = new Map<PlayerId, number>();
  const gameKey = playedGameKey(game);
  for (const seat of game.participants) {
    const row = rowOf.get(seat.id);
    if (row === undefined) continue;
    addToPlayers(seat, resultOfSeat(game, { row, lastRank, ranks, gameKey }), { byPlayer, ranks });
  }
  results.set(game, byPlayer);
  return byPlayer;
}

/** What the player of the seat ranked as `row` did in `game`. */
function resultOfSeat(
  game: FinishedGame,
  {
    row,
    lastRank,
    ranks,
    gameKey,
  }: {
    readonly row: RankingEntry;
    readonly lastRank: number;
    readonly ranks: ReadonlyMap<PlayerId, number>;
    readonly gameKey: string;
  }
): PastResult {
  const { rank, total } = row;
  const title = game.titles?.[row.participant.id]?.id;
  return {
    gameKey,
    rank,
    ranks,
    seats: game.participants.length,
    hasWon: rank === 1,
    hasFinishedLast: rank > 1 && rank === lastRank,
    total,
    winCondition: game.rulesSnapshot.winCondition,
    endedAt: game.endedAt,
    ...(title === undefined ? {} : { title }),
  };
}

/** Gives `result` to each registered player of `seat` who has none yet in this game, and records their rank. */
function addToPlayers(
  seat: Participant,
  result: PastResult,
  { byPlayer, ranks }: { readonly byPlayer: Map<PlayerId, PastResult>; readonly ranks: Map<PlayerId, number> }
): void {
  for (const playerId of playerIdsOf(seat)) {
    if (byPlayer.has(playerId)) continue;
    byPlayer.set(playerId, result);
    ranks.set(playerId, result.rank);
  }
}

/**
 * An empty result log: each game reads its players' lists as recorded, so going through the history
 * costs one pass.
 */
export function createResultLog(): ResultLog {
  const byPlayer = new Map<PlayerId, PastResult[]>();
  return {
    pastOf(game) {
      const past = new Map<ParticipantId, readonly PastResult[]>();
      for (const seat of game.participants) {
        if (seat.playerId) past.set(seat.id, endedBefore(byPlayer.get(seat.playerId), game.endedAt));
      }
      return past;
    },
    record(game) {
      for (const [playerId, result] of resultsOf(game)) {
        const results = byPlayer.get(playerId) ?? [];
        results.unshift(result);
        byPlayer.set(playerId, results);
      }
    },
  };
}

/** The results from games that ended before `endedAtMs`, newest first: games recorded in end order put any tie first. */
function endedBefore(results: readonly PastResult[] | undefined, endedAtMs: EpochMs): readonly PastResult[] {
  if (!results) return [];
  const first = results.findIndex((r) => r.endedAt < endedAtMs);
  if (first === -1) return [];
  return first === 0 ? results : results.slice(first);
}
