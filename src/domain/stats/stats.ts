import type { RankingEntry } from '@/domain/game/scoring';
import { rankingOf } from '@/domain/game/scoring';
import { hasPlayer } from '@/domain/game/teams';
import type { ParticipantId, PlayerId, TemplateId } from '@/domain/game/ids';
import type { FinishedGame, Game, GameTemplate } from '@/domain/game/types';
import type { TemplatePlays } from '@/domain/game/order';
import { compareTemplatePlays } from '@/domain/game/order';
import { playedNewestFirst } from '@/domain/game/lifecycle';
import { playedGameKey } from '@/domain/game/playedGameKey';
import { longestRun } from '@/lib/list';

/**
 * A player's statistics across played games (isPlayed): wins, podiums, most played games, longest winning
 * streak, and how often each saved game is played. Guests never count.
 */

/** A finished game seen from the player's seat. */
export interface GameResult {
  readonly game: FinishedGame;
  readonly rank: number;
  readonly hasWon: boolean;
}

/** A player's record across played games, with their three most played games and their results newest first. */
export interface PlayerStats {
  readonly played: number;
  readonly wins: number;
  readonly winRate: number;
  readonly podiums: number;
  /** Each game told by its key (playedGameKey) and shown under the name of its newest game. */
  readonly topGames: readonly { readonly gameKey: string; readonly name: string; readonly played: number; readonly winRate: number }[];
  readonly longestStreak: number;
  readonly history: readonly GameResult[];
}

/** A player's statistics across played games (isPlayed), alone or in a team. */
export function playerStats(games: readonly Game[], playerId: PlayerId): PlayerStats {
  const history = playerResults(games, playerId);
  const played = history.length;
  const wins = history.filter((r) => r.hasWon).length;
  return {
    played,
    wins,
    winRate: played === 0 ? 0 : wins / played,
    podiums: history.filter((r) => r.rank <= 3).length,
    topGames: topGamesOf(history),
    longestStreak: longestRun(history.map((r) => r.hasWon)),
    history,
  };
}

/** Results of the played games (isPlayed) the player took part in, newest first. Guests never count. */
function playerResults(games: readonly Game[], playerId: PlayerId): GameResult[] {
  return playedNewestFirst(games).flatMap((game) => {
    const participant = game.participants.find((p) => hasPlayer(p, playerId));
    const row = participant && rankingRowOf(game, participant.id);
    return row ? [{ game, rank: row.rank, hasWon: row.rank === 1 }] : [];
  });
}

/** A seat's row in its game's ranking; a game made in the app seats at most MAX_PLAYERS, so the scan stays short. */
const rankingRowOf = (game: Game, seatId: ParticipantId): RankingEntry | undefined => rankingOf(game).find((r) => r.participant.id === seatId);

/** The three most played games of `history`, ties broken by win rate. */
function topGamesOf(history: readonly GameResult[]): PlayerStats['topGames'] {
  // history is newest first: a group takes the name of the first game met.
  const byGame = new Map<string, { name: string; played: number; wins: number }>();
  for (const r of history) {
    const gameKey = playedGameKey(r.game);
    const entry = byGame.get(gameKey) ?? { name: r.game.name, played: 0, wins: 0 };
    entry.played += 1;
    if (r.hasWon) entry.wins += 1;
    byGame.set(gameKey, entry);
  }
  return [...byGame.entries()]
    .map(([gameKey, e]) => ({ gameKey, name: e.name, played: e.played, winRate: e.wins / e.played }))
    .sort((a, b) => b.played - a.played || b.winRate - a.winRate)
    .slice(0, 3);
}

/** The saved games with how many games, finished or running, each was played in: most played first, then by name. */
export function templatesByPlays(templates: readonly GameTemplate[], games: readonly Game[]): TemplatePlays[] {
  const counts = new Map<TemplateId, number>();
  for (const g of games) if (g.templateId) counts.set(g.templateId, (counts.get(g.templateId) ?? 0) + 1);
  return templates.map((template) => ({ template, plays: counts.get(template.id) ?? 0 })).sort(compareTemplatePlays);
}
