import { describe, it } from '@jest/globals';
import { performance } from 'perf_hooks';
import { backfillTitles, playerTitle } from '@/domain/awards/awardTitles';
import { avatarOfPlace } from '@/domain/avatars/avatars';
import { titleCollection } from '@/domain/awards/titleCollection';
import { pastResults } from '@/domain/awards/titleHistory';
import { isFirstTimeTitle, titleMemoryOf } from '@/domain/awards/titleMemory';
import { decodeGame } from '@/domain/decode/decodeGame';
import { PALETTE_SIZE, withLiveColors } from '@/domain/game/colors';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { playedNewestFirst } from '@/domain/game/lifecycle';
import { QUICK_RULES, leaders } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { finishedGamesByPlayer } from '@/domain/stats/playerGames';
import { playerStats } from '@/domain/stats/stats';

/**
 * How long the work that grows with the history takes, on a player who played every game, at each
 * of SIZES: `npm run bench`. Two sizes show the slope; performance pull requests quote both before
 * and after. It asserts nothing.
 */

const SIZES = [500, 1000];
const ROUNDS = 10;
const ANA = toPlayerId('ana');
const PLAYERS = [ANA, ...['ben', 'cleo', 'dan'].map(toPlayerId)];
/** Ana's seat in every game. */
const SEAT = toParticipantId('s0');

/** A finished game of four players over ten rounds, saved without its titles, the scores varied by the game's number. */
function gameNumber(n: number): FinishedGame {
  const seats = PLAYERS.map((playerId, i) => ({ id: toParticipantId(`s${i}`), playerId, color: i }));

  return {
    id: toGameId(`g${n}`),
    templateId: null,
    name: n % 3 === 0 ? 'Skyjo' : 'Uno',
    rulesSnapshot: QUICK_RULES,
    participants: seats,
    rounds: Array.from({ length: ROUNDS }, (_, r) => ({
      index: r + 1,
      scores: Object.fromEntries(seats.map((s, i) => [s.id, (n * 7 + r * 3 + i * 11) % 23])),
    })),
    status: 'finished',
    endReason: 'manual',
    startedAt: n * 1000,
    endedAt: n * 1000 + 500,
  };
}

/** Runs per measure, after one warm-up. */
const RUNS = 7;

/**
 * Prints the median time of `work`, in milliseconds, over RUNS runs after one warm-up. Each run gets
 * a fresh `input`, built outside the timing, so caches kept by game object start cold every time.
 */
function timed<T>(label: string, input: () => T, work: (input: T) => unknown): void {
  work(input());
  const times = Array.from({ length: RUNS }, () => {
    const fresh = input();
    const start = performance.now();
    work(fresh);
    return performance.now() - start;
  }).sort((a, b) => a - b);
  const median = times.at(Math.floor(RUNS / 2));
  if (median === undefined) throw new Error(`${label}: no run to take the median of`);
  console.info(`${label}: ${median.toFixed(1)} ms`);
}

/** A game as the phone keeps it, read back and checked. */
function readBack(json: string): void {
  const read = decodeGame(JSON.parse(json));
  if (!read.ok) throw new Error('the bench history does not read back');
}

describe.each(SIZES)('history of %i games', (count) => {
  it('times the start, the stats, the profile and what each saved round redoes', () => {
    const untitled = Array.from({ length: count }, (_, n) => gameNumber(n));
    const titled = [...backfillTitles(untitled)];
    const stored = titled.map((game) => JSON.stringify(game));
    // Copies: what the app works out once is kept by game object.
    const settled = (): FinishedGame[] => titled.map((game) => ({ ...game }));
    const awaiting = (): FinishedGame[] => untitled.map((game) => ({ ...game }));
    const players = PLAYERS.map((id, place) => ({ id, name: id, avatar: avatarOfPlace(place, new Set()), createdAt: 0 }));

    timed(
      'start, saved games read back',
      () => stored,
      (games) => games.forEach(readBack)
    );
    // The titles are drawn as the games are asked for: spread, so every one is.
    timed('start, titles already given', settled, (games) => [...backfillTitles(games)]);
    timed('start, titles given to every game (once, for a history without any)', awaiting, (games) => [...backfillTitles(games)]);
    timed('leaders of every game (history rows)', settled, (games) => games.forEach((g) => leaders(g)));
    timed('profile stats', settled, (games) => playerStats(games, ANA));
    timed('profile title collection', settled, (games) => titleCollection(games, ANA));
    timed('profile, one page of twenty titles', settled, (games) => games.slice(0, 20).forEach((g) => playerTitle(g, games, ANA)));
    timed('end screen, sheet of a seat: is its title new', settled, (games) => {
      const newest = games.at(-1);
      if (!newest) throw new Error('the bench history is empty');

      return isFirstTimeTitle(titleMemoryOf(pastResults(newest, playedNewestFirst(games)).get(SEAT)), 'champion');
    });
    timed('each round: live colours of every game', settled, (games) => games.map((g) => withLiveColors(g, players, PALETTE_SIZE)));
    timed('each round: games by player (Players tab)', settled, finishedGamesByPlayer);
  });
});
