import type { EpochMs } from '@/lib/epoch';
import type { Timeline as GameTimeline } from './timeline';
import { finalRows, lastRankAt, rankAt, roundWins, rowsAt, scoresOf, soleLastAt, soleLeaderAt, sum, totalAt, uniqueBest } from './timeline';
import type { ParticipantId, PlayerId } from '@/domain/game/ids';
import type { Game, WinCondition } from '@/domain/game/types';
import { playedGameKey } from '@/domain/game/playedGameKey';
import type { PlaceTitleId } from './placeTitles';
import { PLACE_TITLES } from './placeTitles';
import { PODIUM_RANKS } from './titleBands';
import type { PlaceRule } from './titlePlacing';
import { entriesOf } from '@/lib/records';

/**
 * End-of-game titles: a seat draws one among those it meets whose places suit it (titleRule.ts,
 * titlePlaces.ts). A performance title tells how the game went and has a condition on it; a place
 * title, the generic one of a place, is data (placeTitles.ts). This is their catalogue.
 */

/** A title's grade, from the most common up: a higher grade is more prestigious. */
export type Rarity = (typeof RARITIES)[number];

/** A game as titles read it; one still running has no end. */
export type Scored = Pick<Game, 'id' | 'templateId' | 'catalogId' | 'name' | 'participants' | 'rounds' | 'rulesSnapshot' | 'startedAt'> & {
  readonly endedAt?: EpochMs;
};

/** A game the seat's player finished before this one. */
export interface PastResult {
  /** Which game it was (playedGameKey), read by the titles about one game. */
  readonly gameKey: string;
  readonly rank: number;
  /** The final rank of every registered player who sat in the game, a team's for its members; one map shared by the game's players. */
  readonly ranks: ReadonlyMap<PlayerId, number>;
  readonly seats: number;
  readonly hasWon: boolean;
  readonly hasFinishedLast: boolean;
  /** The seat's final total, a team's for its members; read with `winCondition`, which says which end is best. */
  readonly total: number;
  /** The game's rule for the best total, so a total is only compared with those of the same rule. */
  readonly winCondition: WinCondition;
  /** When the game ended, which measures how long the player stayed away. */
  readonly endedAt: EpochMs;
  /** The title the player earned in it. */
  readonly title?: TitleId;
}

/** A game's timeline as the title tests read it, with each seat's earlier games. */
export interface Timeline extends GameTimeline {
  readonly game: Scored;
  /** By seat, the player's earlier games, newest first; absent for guests and teams. */
  readonly past: ReadonlyMap<ParticipantId, readonly PastResult[]>;
  /** The titles the game can award, the same for every seat (awardableTitles). */
  readonly awardable: readonly CatalogTitle[];
}

/** What a title test finds: the figure its text quotes and the rival it names, or undefined when the seat does not qualify. */
export type Found = { readonly value?: number; readonly rival?: ParticipantId } | undefined;

/** What the entries of both kinds of title share. */
interface TitleBase {
  /** A plain string: TitleId is derived from the entries this type checks, and CatalogTitle narrows it. */
  readonly id: string;
  readonly rarity: Rarity;
}

/** A title for what the seat did in the game: the test a seat must pass. */
export interface PerformanceTitleDef extends TitleBase {
  readonly kind: 'performance';
  readonly test: (t: Timeline, id: ParticipantId) => Found;
}

/** The generic title of a place: what that place asks of a seat. */
export interface PlaceTitleDef extends TitleBase {
  readonly kind: 'place';
  readonly rule: PlaceRule;
}

/** A title: a performance title, or a place title. */
export type TitleDef = PerformanceTitleDef | PlaceTitleDef;

/** A performance title as the catalogue's entries write it; its kind is set once, below. */
type PerformanceEntry = Omit<PerformanceTitleDef, 'kind'>;

/** A title a seat qualifies for, with the figure its text quotes and the rival it names. */
export interface QualifiedTitle {
  readonly def: CatalogTitle;
  readonly value?: number;
  readonly rival?: ParticipantId;
}

/** A rival a seat finished ahead of, and in how many games in a row. */
interface Rivalry {
  readonly rival: ParticipantId;
  readonly run: number;
}

const DAY_MS = 86_400_000;
/** Days away after which a win is a return. */
const LONG_ABSENCE_DAYS = 30;
/** Games in a row finished ahead of the same rival, the current one included, that make a nemesis. */
const NEMESIS_STREAK = 5;
/**
 * Rounds before never being last or never standing out earns a title: two, as big tables play short
 * games (Skyjo at eight seats ends in two or three) whose seats near the foot have no other title.
 */
const UNNOTICED_ROUNDS = 2;

const YES = {};
function when(condition: boolean, value?: number): Found {
  if (!condition) return undefined;
  return value === undefined ? YES : { value };
}

const halfwayRound = (t: Timeline) => Math.max(0, Math.floor(t.rounds / 2) - 1);
const finalRank = (t: Timeline, id: ParticipantId) => rankAt(t, t.rounds - 1, id);
const finalTotalOf = (t: Timeline, id: ParticipantId) => totalAt(t, t.rounds - 1, id);

const isSoleWinner = (t: Timeline, id: ParticipantId) => soleLeaderAt(t, t.rounds - 1) === id;

/** Gap between the sole winner and the runner-up, undefined without both. */
function winningGap(t: Timeline): number | undefined {
  const winner = soleLeaderAt(t, t.rounds - 1);
  const second = finalRows(t).find((r) => r.rank === 2);
  return winner && second ? Math.abs(finalTotalOf(t, winner) - second.total) : undefined;
}

const isClose = (t: Timeline, gap: number | undefined) => gap !== undefined && gap <= Math.max(1, t.game.rulesSnapshot.scoreStep);

/** The sole winner scored `ratio` times the runner-up (a `ratio`-th of it when the lowest wins). */
function winsBy(t: Timeline, id: ParticipantId, ratio: number): boolean {
  const second = finalRows(t).find((r) => r.rank === 2);
  if (!isSoleWinner(t, id) || !second) return false;
  const total = finalTotalOf(t, id);
  const [high, low] = t.sign === 1 ? [total, second.total] : [second.total, total];
  return low > 0 && high >= ratio * low;
}

function longestStreak(t: Timeline, id: ParticipantId): number {
  let run = 0;
  let best = 0;
  for (const winner of t.roundWinners) {
    run = winner === id ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

const rankChanges = (t: Timeline, id: ParticipantId) => t.history.slice(1).filter((_, i) => rankAt(t, i + 1, id) !== rankAt(t, i, id)).length;

/** How widely the scores vary: their variance times the square of their count, a whole number so that two seats varying alike compare equal. */
function spreadOf(scores: readonly number[]): number {
  return scores.length * sum(scores.map((score) => score ** 2)) - sum(scores) ** 2;
}

/** How many of the newest results pass `test` before the first that does not. */
function runOf(results: readonly PastResult[], test: (r: PastResult) => boolean): number {
  const stop = results.findIndex((r) => !test(r));
  return stop === -1 ? results.length : stop;
}

/** The seat's player's earlier games, newest first; none for guests and teams. */
const pastOf = (t: Timeline, id: ParticipantId): readonly PastResult[] => t.past.get(id) ?? [];

/** How many of the newest games, whatever the game, the player finished ahead of `rival`; a game without the rival is skipped, a tie ends the run. */
function gamesAheadOf(results: readonly PastResult[], rival: PlayerId): number {
  let run = 0;
  for (const result of results) {
    const theirs = result.ranks.get(rival);
    if (theirs === undefined) continue;
    if (result.rank >= theirs) break;
    run += 1;
  }
  return run;
}

/**
 * The single registered seat behind this one that its player has finished ahead of for the most games in a
 * row, the current game included; on equal streaks the best ranked, then the first in ranking order.
 */
function mostBeatenRival(t: Timeline, id: ParticipantId): Rivalry | undefined {
  const own = finalRank(t, id);
  const past = pastOf(t, id);
  let best: Rivalry | undefined;
  for (const { participant, rank } of finalRows(t)) {
    if (participant.id === id || participant.playerId === undefined || rank <= own) continue;
    const run = gamesAheadOf(past, participant.playerId) + 1;
    if (run > (best?.run ?? 0)) best = { rival: participant.id, run };
  }
  return best;
}
/** The seat's player's earlier games of this same game, newest first. */
function sameGame(t: Timeline, id: ParticipantId): readonly PastResult[] {
  const gameKey = playedGameKey(t.game);
  return pastOf(t, id).filter((r) => r.gameKey === gameKey);
}
const hasWon = (t: Timeline, id: ParticipantId) => finalRank(t, id) === 1;

const seatOf = (t: Timeline, id: ParticipantId) => t.game.participants.find((p) => p.id === id);

/** Share of earlier games won, for players with at least three. */
function winRate(t: Timeline, id: ParticipantId): number | undefined {
  const past = pastOf(t, id);
  return past.length >= 3 ? past.filter((r) => r.hasWon).length / past.length : undefined;
}

/** The win rate of `id` against the other seats' known win rates. */
function rateAgainstOthers(t: Timeline, id: ParticipantId) {
  const own = winRate(t, id);
  const others = t.game.participants
    .filter((p) => p.id !== id)
    .map((p) => winRate(t, p.id))
    .filter((r): r is number => r !== undefined);
  return own === undefined || others.length === 0 ? undefined : { own, others };
}

/** How many rounds the seat was the only one to score nothing: a table where everyone else scores 0 too does not count. */
function roundsAloneAtZero(t: Timeline, id: ParticipantId): number {
  const scoredNothing = (scores: Readonly<Record<ParticipantId, number>>, seat: ParticipantId): boolean => (scores[seat] ?? 0) === 0;
  return t.game.rounds.filter(
    ({ scores }) => scoredNothing(scores, id) && t.game.participants.every((p) => p.id === id || !scoredNothing(scores, p.id))
  ).length;
}

/** The most places the seat gained in one round, 0 when it never gained any. */
function biggestJump(t: Timeline, id: ParticipantId): number {
  let best = 0;
  for (let k = 1; k < t.rounds; k++) best = Math.max(best, rankAt(t, k - 1, id) - rankAt(t, k, id));
  return best;
}

/** Whether the seat was one of several in first place before the last round; needs two rounds. */
function sharedTheLeadBeforeLast(t: Timeline, id: ParticipantId): boolean {
  if (t.rounds < 2) return false;
  const leaders = rowsAt(t, t.rounds - 2).filter((r) => r.rank === 1);
  return leaders.length > 1 && leaders.some((r) => r.participant.id === id);
}

/** Whole days between the end of the seat's player's last game and the start of this one, undefined without an earlier game. */
function daysAway(t: Timeline, id: ParticipantId): number | undefined {
  const last = pastOf(t, id)[0];
  return last === undefined ? undefined : Math.floor((t.game.startedAt - last.endedAt) / DAY_MS);
}

function leadChanges(t: Timeline): number {
  let changes = 0;
  let leader: ParticipantId | undefined;
  for (let k = 0; k < t.rounds; k++) {
    const now = soleLeaderAt(t, k);
    if (now === undefined) continue;
    if (leader !== undefined && now !== leader) changes += 1;
    leader = now;
  }
  return changes;
}

const isFourthOfALargeTable = (t: Timeline, id: ParticipantId) => t.seats >= 5 && finalRank(t, id) === 4;

/** Whether the seat ranked off the podium after every round, the last one included. */
const neverOnThePodium = (t: Timeline, id: ParticipantId) => t.history.every((_, k) => rankAt(t, k, id) > PODIUM_RANKS);

/** Whether the seat was the only one in last place after some round and is neither the winner nor in last place at the end. */
function escapedLastPlace(t: Timeline, id: ParticipantId): boolean {
  const rank = finalRank(t, id);
  return rank > 1 && rank < lastRankAt(t, t.rounds - 1) && t.history.some((_, k) => soleLastAt(t, k) === id);
}

/** A sole last place is lost from sight when it trails the seat above by at least this many times the spread of the seats above it. */
const LOST_FROM_SIGHT_SPREADS = 2;

/** Whether the sole last place trails the seat above it by at least LOST_FROM_SIGHT_SPREADS times the spread above (one score step at least). */
function isLostFromSight(t: Timeline, id: ParticipantId): boolean {
  if (soleLastAt(t, t.rounds - 1) !== id) return false;
  const above = finalRows(t)
    .filter((r) => r.participant.id !== id)
    .map((r) => t.sign * r.total);
  if (above.length < 2) return false;
  const gap = Math.min(...above) - t.sign * finalTotalOf(t, id);
  const spread = Math.max(...above) - Math.min(...above);
  return gap >= LOST_FROM_SIGHT_SPREADS * Math.max(spread, t.game.rulesSnapshot.scoreStep, 1);
}

/** How far the seat's total is below the nearest total strictly better than it, in points; undefined when none is. */
function gapToBetter(t: Timeline, id: ParticipantId): number | undefined {
  const own = t.sign * finalTotalOf(t, id);
  const better = finalRows(t)
    .map((r) => t.sign * r.total)
    .filter((total) => total > own);
  return better.length === 0 ? undefined : Math.min(...better) - own;
}

/**
 * Every performance title a seat can earn; `as const` so the ids make part of TitleId.
 */
const ENTRIES = [
  { id: 'otherDimension', rarity: 'legendary', test: (t, id) => when(winsBy(t, id, 5)) },
  {
    id: 'dynasty',
    rarity: 'legendary',
    test: (t: Timeline, id: ParticipantId): Found => {
      const run = runOf(sameGame(t, id), (r) => r.hasWon) + 1;
      return when(hasWon(t, id) && run >= 5, run);
    },
  },
  {
    id: 'winningRun',
    rarity: 'epic',
    test: (t: Timeline, id: ParticipantId): Found => {
      const run = runOf(pastOf(t, id), (r) => r.hasWon) + 1;
      return when(hasWon(t, id) && run >= 3, run);
    },
  },
  {
    id: 'finallyWon',
    rarity: 'epic',
    test: (t: Timeline, id: ParticipantId): Found => {
      const past = pastOf(t, id);
      return when(hasWon(t, id) && past.length >= 5 && past.every((r) => !r.hasWon), past.length + 1);
    },
  },
  {
    id: 'stairs',
    rarity: 'epic',
    test: (t: Timeline, id: ParticipantId): Found => {
      const [latest, before] = pastOf(t, id);
      return when(hasWon(t, id) && latest?.rank === 2 && before?.rank === 3);
    },
  },
  {
    id: 'champagne',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const past = pastOf(t, id);
      return when(hasWon(t, id) && past.length >= 3 && past.every((r) => !r.hasWon), past.length);
    },
  },
  { id: 'revenge', rarity: 'rare', test: (t, id) => when(hasWon(t, id) && sameGame(t, id)[0]?.hasWon === false) },
  {
    id: 'blackCat',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const run = runOf(pastOf(t, id), (r) => !r.hasWon) + 1;
      return when(!hasWon(t, id) && run >= 5, run);
    },
  },
  {
    id: 'nemesis',
    rarity: 'common',
    test: (t: Timeline, id: ParticipantId): Found => {
      const beaten = mostBeatenRival(t, id);
      return beaten && beaten.run >= NEMESIS_STREAK ? { value: beaten.run, rival: beaten.rival } : undefined;
    },
  },
  { id: 'chocolateMedal', rarity: 'common', test: (t, id) => when(isFourthOfALargeTable(t, id)) },
  { id: 'whatPodium', rarity: 'common', test: (t, id) => when(t.seats >= 5 && t.rounds >= 2 && neverOnThePodium(t, id)) },
  { id: 'backToBack', rarity: 'common', test: (t, id) => when(hasWon(t, id) && pastOf(t, id)[0]?.hasWon === true) },
  { id: 'perfectGame', rarity: 'legendary', test: (t, id) => when(t.rounds >= 5 && t.roundWinners.every((w) => w === id)) },
  { id: 'miracle', rarity: 'legendary', test: (t, id) => when(t.rounds >= 3 && isSoleWinner(t, id) && soleLastAt(t, t.rounds - 2) === id) },
  {
    id: 'sleeper',
    rarity: 'epic',
    test: (t, id) => when(t.rounds >= 3 && isSoleWinner(t, id) && t.history.slice(0, -1).every((_, k) => soleLeaderAt(t, k) !== id)),
  },
  { id: 'beginnersLuck', rarity: 'epic', test: (t, id) => when(t.past.has(id) && pastOf(t, id).length === 0 && hasWon(t, id)) },
  {
    id: 'perfectTie',
    rarity: 'epic',
    test: (t) => when(t.rounds >= 2 && finalRows(t).every((r) => r.rank === 1)),
  },
  { id: 'comeback', rarity: 'epic', test: (t, id) => when(t.rounds >= 4 && isSoleWinner(t, id) && soleLastAt(t, halfwayRound(t)) === id) },
  {
    id: 'unstoppable',
    rarity: 'epic',
    test: (t: Timeline, id: ParticipantId): Found => {
      const run = longestStreak(t, id);
      return when(run >= 5, run);
    },
  },
  { id: 'merciless', rarity: 'epic', test: (t, id) => when(winsBy(t, id, 3)) },
  {
    id: 'bullseye',
    rarity: 'epic',
    test: (t: Timeline, id: ParticipantId): Found => {
      const target = t.game.rulesSnapshot.targetScore;
      return when(target !== undefined && finalTotalOf(t, id) === target, target);
    },
  },
  {
    id: 'freefall',
    rarity: 'common',
    test: (t, id) => when(t.rounds >= 4 && t.seats >= 3 && soleLeaderAt(t, halfwayRound(t)) === id && soleLastAt(t, t.rounds - 1) === id),
  },
  { id: 'wireToWire', rarity: 'rare', test: (t, id) => when(t.rounds >= 3 && t.history.every((_, k) => soleLeaderAt(t, k) === id)) },
  { id: 'photoFinish', rarity: 'rare', test: (t, id) => when(isSoleWinner(t, id) && isClose(t, winningGap(t))) },
  { id: 'crushing', rarity: 'rare', test: (t, id) => when(winsBy(t, id, 2)) },
  { id: 'lastGasp', rarity: 'rare', test: (t, id) => when(t.rounds >= 3 && isSoleWinner(t, id) && rankAt(t, t.rounds - 2, id) > 1) },
  {
    id: 'hotStreak',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const run = longestStreak(t, id);
      return when(run >= 3, run);
    },
  },
  { id: 'heartbreak', rarity: 'rare', test: (t, id) => when(finalRank(t, id) === 2 && isClose(t, winningGap(t))) },
  {
    id: 'nailBiter',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const changes = leadChanges(t);
      return when(isSoleWinner(t, id) && changes >= 4, changes);
    },
  },
  {
    id: 'kingOfTheHill',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const led = (seat: ParticipantId) => t.history.filter((_, k) => soleLeaderAt(t, k) === seat).length;
      return when(t.rounds >= 3 && uniqueBest(t, led) === id && led(id) * 2 >= t.rounds, led(id));
    },
  },
  {
    id: 'lateSurge',
    rarity: 'rare',
    test: (t, id) => when(t.rounds >= 3 && t.roundWinners[t.rounds - 1] === id && finalRank(t, id) < rankAt(t, t.rounds - 2, id)),
  },
  {
    id: 'underdog',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const rates = rateAgainstOthers(t, id);
      return when(hasWon(t, id) && rates !== undefined && rates.others.every((r) => r > rates.own));
    },
  },
  { id: 'redemption', rarity: 'rare', test: (t, id) => when(hasWon(t, id) && pastOf(t, id)[0]?.hasFinishedLast === true) },
  {
    id: 'twins',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const total = finalTotalOf(t, id);
      return when(finalRank(t, id) > 1 && finalRows(t).some((r) => r.participant.id !== id && r.total === total), total);
    },
  },
  { id: 'redLantern', rarity: 'rare', test: (t, id) => when(t.seats >= 3 && t.rounds >= 3 && t.history.every((_, k) => soleLastAt(t, k) === id)) },
  { id: 'fadeOut', rarity: 'rare', test: (t, id) => when(t.rounds >= 4 && soleLeaderAt(t, halfwayRound(t)) === id && finalRank(t, id) > 1) },
  {
    id: 'rollerCoaster',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const changes = rankChanges(t, id);
      return when(changes >= 3, changes);
    },
  },
  {
    id: 'bigJump',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const places = biggestJump(t, id);
      return when(places >= 3, places);
    },
  },
  { id: 'neckAndNeck', rarity: 'rare', test: (t, id) => when(isSoleWinner(t, id) && sharedTheLeadBeforeLast(t, id)) },
  { id: 'rightHand', rarity: 'rare', test: (t, id) => when(t.rounds >= 3 && t.history.every((_, k) => rankAt(t, k, id) === 2)) },
  {
    id: 'backInBusiness',
    rarity: 'rare',
    test: (t: Timeline, id: ParticipantId): Found => {
      const days = daysAway(t, id);
      return when(hasWon(t, id) && days !== undefined && days >= LONG_ABSENCE_DAYS, days);
    },
  },
  {
    id: 'personalBest',
    rarity: 'common',
    test: (t: Timeline, id: ParticipantId): Found => {
      const total = finalTotalOf(t, id);
      const earlier = sameGame(t, id).filter((r) => r.winCondition === t.game.rulesSnapshot.winCondition);
      return when(earlier.length > 0 && earlier.every((r) => t.sign * total > t.sign * r.total), total);
    },
  },
  {
    id: 'bestRound',
    rarity: 'common',
    test: (t: Timeline, id: ParticipantId): Found => {
      const best = (seat: ParticipantId) => Math.max(...scoresOf(t, seat).map((s) => t.sign * s));
      return when(uniqueBest(t, best) === id, t.sign * best(id));
    },
  },
  {
    id: 'worstRound',
    rarity: 'common',
    test: (t: Timeline, id: ParticipantId): Found => {
      const worst = (seat: ParticipantId) => Math.max(...scoresOf(t, seat).map((s) => -t.sign * s));
      return when(t.seats >= 3 && uniqueBest(t, worst) === id, -t.sign * worst(id));
    },
  },
  { id: 'inTheRed', rarity: 'common', test: (t, id) => when(t.sign === 1 && finalTotalOf(t, id) < 0, finalTotalOf(t, id)) },
  {
    id: 'metronome',
    rarity: 'common',
    test: (t, id) => when(t.rounds >= 4 && uniqueBest(t, (seat) => -spreadOf(scoresOf(t, seat))) === id),
  },
  {
    // Rounds where this seat alone scored nothing, where points are good: a round everyone else also missed
    // (an Uno hand, where only the winner scores) says nothing of this seat.
    id: 'blank',
    rarity: 'common',
    test: (t: Timeline, id: ParticipantId): Found => {
      const empty = roundsAloneAtZero(t, id);
      return when(t.sign === 1 && t.rounds >= 2 && empty >= 1, empty);
    },
  },
  {
    // The second half worth at least twice the first, where points are good.
    id: 'diesel',
    rarity: 'common',
    test: (t: Timeline, id: ParticipantId): Found => {
      const scores = scoresOf(t, id);
      const first = sum(scores.slice(0, halfwayRound(t) + 1));
      return when(t.sign === 1 && t.rounds >= 4 && first > 0 && sum(scores.slice(halfwayRound(t) + 1)) >= 2 * first);
    },
  },
  { id: 'climber', rarity: 'common', test: (t, id) => when(t.rounds >= 2 && finalRank(t, id) < rankAt(t, halfwayRound(t), id)) },
  { id: 'slide', rarity: 'common', test: (t, id) => when(t.rounds >= 2 && finalRank(t, id) > rankAt(t, halfwayRound(t), id)) },
  {
    // One round brought at least 40 % of the total, where points are good.
    id: 'fireworks',
    rarity: 'common',
    test: (t: Timeline, id: ParticipantId): Found => {
      const total = finalTotalOf(t, id);
      return when(t.sign === 1 && t.rounds >= 4 && total > 0 && Math.max(...scoresOf(t, id)) >= 0.4 * total);
    },
  },
  {
    // Never stood out: no round won, never alone in front or at the back.
    id: 'invisible',
    rarity: 'common',
    test: (t, id) =>
      when(
        t.seats >= 3 &&
          t.rounds >= UNNOTICED_ROUNDS &&
          roundWins(t, id) === 0 &&
          t.history.every((_, k) => soleLeaderAt(t, k) !== id && soleLastAt(t, k) !== id)
      ),
  },
  {
    id: 'neverLast',
    rarity: 'common',
    test: (t, id) => when(t.seats >= 3 && t.rounds >= UNNOTICED_ROUNDS && !hasWon(t, id) && t.history.every((_, k) => soleLastAt(t, k) !== id)),
  },
  {
    id: 'inTheShadow',
    rarity: 'common',
    test: (t, id) => when(t.rounds >= 3 && finalRank(t, id) === 2 && t.history.every((_, k) => soleLeaderAt(t, k) !== id)),
  },
  { id: 'closer', rarity: 'common', test: (t, id) => when(t.rounds >= 2 && t.roundWinners[t.rounds - 1] === id) },
  { id: 'comfortable', rarity: 'common', test: (t, id) => when(winsBy(t, id, 1.5)) },
  { id: 'guestStar', rarity: 'common', test: (t, id) => when(!!seatOf(t, id)?.guestName && hasWon(t, id)) },
  {
    id: 'veteran',
    rarity: 'common',
    test: (t: Timeline, id: ParticipantId): Found => {
      const count = pastOf(t, id).length + 1;
      return when(t.past.has(id) && count % 50 === 0, count);
    },
  },
  {
    id: 'podiumRegular',
    rarity: 'common',
    // Top three only counts as a podium with at least four at the table.
    test: (t: Timeline, id: ParticipantId): Found => {
      const run = runOf(pastOf(t, id), (r) => r.seats >= 4 && r.rank <= 3) + 1;
      return when(t.seats >= 4 && finalRank(t, id) <= 3 && run >= 5, run);
    },
  },
  { id: 'fallenKing', rarity: 'common', test: (t, id) => when(soleLastAt(t, t.rounds - 1) === id && pastOf(t, id)[0]?.hasWon === true) },
  { id: 'debut', rarity: 'common', test: (t, id) => when(t.past.has(id) && sameGame(t, id).length === 0) },
  {
    id: 'alwaysAverage',
    rarity: 'common',
    test: (t, id) => when(t.rounds >= UNNOTICED_ROUNDS && t.history.every((_, k) => soleLeaderAt(t, k) !== id && soleLastAt(t, k) !== id)),
  },
  {
    id: 'allThatForThis',
    rarity: 'rare',
    test: (t, id) => when(t.rounds >= 2 && finalRank(t, id) > PODIUM_RANKS && t.history.some((_, k) => rankAt(t, k, id) <= PODIUM_RANKS)),
  },
  // Where points are good: a total of 0 is the foot, and in a finish order or in wins it is the last place's.
  { id: 'zeroPoints', rarity: 'common', test: (t, id) => when(t.sign === 1 && finalTotalOf(t, id) === 0) },
  {
    id: 'bigDive',
    rarity: 'common',
    test: (t, id) => when(t.rounds >= 2 && soleLastAt(t, t.rounds - 1) === id && t.history.some((_, k) => soleLeaderAt(t, k) === id)),
  },
  { id: 'lostFromSight', rarity: 'rare', test: (t, id) => when(isLostFromSight(t, id)) },
  { id: 'littleMiracle', rarity: 'rare', test: (t, id) => when(t.rounds >= 3 && soleLastAt(t, t.rounds - 2) === id && escapedLastPlace(t, id)) },
  {
    id: 'stillStanding',
    rarity: 'common',
    test: (t, id) => when(t.rounds >= 2 && escapedLastPlace(t, id) && !(t.rounds >= 3 && soleLastAt(t, t.rounds - 2) === id)),
  },
  {
    id: 'almost',
    rarity: 'common',
    test: (t, id) => when(finalRank(t, id) >= PODIUM_RANKS && isClose(t, gapToBetter(t, id))),
  },
] as const satisfies readonly PerformanceEntry[];

/** Identifies one of the performance titles. */
export type PerformanceTitleId = (typeof ENTRIES)[number]['id'];

/** Identifies one of the end-of-game titles. */
export type TitleId = PerformanceTitleId | PlaceTitleId;

/** A title of the catalogue, its id one of TitleId. */
export type CatalogTitle = TitleDef & { readonly id: TitleId };

const PERFORMANCE_TITLES: readonly CatalogTitle[] = ENTRIES.map((entry): CatalogTitle => ({ ...entry, kind: 'performance' }));

const PLACE_TITLE_DEFS: readonly CatalogTitle[] = entriesOf(PLACE_TITLES).map(([id, title]): CatalogTitle => ({ id, kind: 'place', ...title }));

/** What a title shown from a stored game needs: its id and grade. */
export interface TitleRef {
  readonly id: TitleId;
  readonly rarity: Rarity;
}

/** Every title a seat can earn: the performance titles, then the place titles. */
export const TITLES: readonly CatalogTitle[] = [...PERFORMANCE_TITLES, ...PLACE_TITLE_DEFS];

/** Grades from the most common up. */
export const RARITIES = ['common', 'rare', 'epic', 'legendary'] as const;

const DEFS: ReadonlyMap<string, TitleRef> = new Map<string, TitleRef>(TITLES.map((def): [string, TitleRef] => [def.id, def]));

/** Whether `id` names a title of the catalogue. */
export const isTitleId = (id: unknown): id is TitleId => typeof id === 'string' && DEFS.has(id);

/** The title with this id, undefined for one from a newer version of the app. */
export function titleDef(id: string): TitleRef | undefined {
  return DEFS.get(id);
}

/** Number of titles there are to earn. */
export const TITLE_COUNT = TITLES.length;
