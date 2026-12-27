import { seededRandom } from '@/lib/random';
import type { Title } from '@/domain/awards/awardTitles';
import { awardTitles, qualifiedTitles, titleTimeline } from '@/domain/awards/awardTitles';
import type { Band } from '@/domain/awards/titleBands';
import { bandOf } from '@/domain/awards/titleBands';
import type { Rarity, TitleId } from '@/domain/awards/titleCatalog';
import { finalRows } from '@/domain/awards/timeline';
import { TITLE_PLACES } from '@/domain/awards/titlePlaces';
import type { Past } from '@/domain/awards/titleHistory';
import { createResultLog } from '@/domain/awards/titleHistory';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import type { FinishedGame, Participant, Rules } from '@/domain/game/types';

/**
 * A fixed corpus of simulated games for the odds tests: leagues of registered players with uneven
 * skill who meet again and again, with guests and teams filling the table, over several scoring styles.
 */

/** What one seat of the corpus met and received. */
export interface SeatOutcome {
  readonly band: Band;
  readonly seats: number;
  /** Titles the seat met whose places suit its band. */
  readonly opportunities: readonly TitleId[];
  /** The title it received, if any. */
  readonly received?: { readonly id: TitleId; readonly rarity: Rarity };
  readonly registered: boolean;
}

interface Style {
  readonly rules: Partial<Rules>;
  readonly rounds: readonly [number, number];
  /** A round's score for a player of the given skill. */
  readonly score: (random: () => number, skill: number) => number;
}

const whole = (random: () => number, max: number): number => Math.floor(random() * (max + 1));

const STYLES: readonly Style[] = [
  { rules: {}, rounds: [3, 12], score: (r, skill) => Math.round(whole(r, 20) * skill) },
  { rules: { winCondition: 'lowest' }, rounds: [4, 10], score: (r, skill) => Math.round((whole(r, 40) - 10) / skill) },
  { rules: { targetScore: 50 }, rounds: [5, 9], score: (r, skill) => Math.round(whole(r, 12) * skill) },
  { rules: {}, rounds: [3, 8], score: (r) => whole(r, 6) },
  { rules: {}, rounds: [1, 1], score: (r, skill) => Math.round(whole(r, 150) * skill) },
  { rules: { scoreStep: 10 }, rounds: [4, 12], score: (r, skill) => Math.round(whole(r, 12) * skill) * 10 },
  { rules: {}, rounds: [6, 14], score: (r, skill) => Math.round((whole(r, 60) - 15) * skill) },
  { rules: {}, rounds: [14, 24], score: (r, skill) => Math.round(whole(r, 15) * skill) },
];

const LEAGUES = 40;
const GAMES_PER_LEAGUE = 60;
const POOL = 5;
/** Table sizes, 3 to 5 the most common. */
const TABLE_SIZES = [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6, 7, 8];
const GAME_NAMES = ['Alpha', 'Beta', 'Gamma'];

const pick = <T>(random: () => number, items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;

/** Every seat of every game of the corpus, games worked out in the order they were played. */
export function simulateCorpus(seed: string): SeatOutcome[] {
  const random = seededRandom(seed);
  const outcomes: SeatOutcome[] = [];
  for (let league = 0; league < LEAGUES; league++) {
    const pool = Array.from({ length: POOL }, (_, i) => i);
    const skills = pool.map(() => 0.6 + random() * 0.9);
    const log = createResultLog();
    for (let n = 0; n < GAMES_PER_LEAGUE; n++) {
      const finished = playGame({ random, league, n, pool, skills });
      const past = log.pastOf(finished);
      const awarded = awardTitles(finished, seededRandom(finished.id), past);
      outcomes.push(...outcomesOf(finished, past, awarded));
      log.record({ ...finished, titles: Object.fromEntries(awarded.map((a) => [a.participantId, { id: a.id }])) });
    }
  }
  return outcomes;
}

/** Where a game of the corpus is played: its league, its rank in it, the league's players and their skills. */
interface GameSetting {
  readonly random: () => number;
  readonly league: number;
  readonly n: number;
  readonly pool: readonly number[];
  readonly skills: readonly number[];
}

/** One game of a league, played from `random`: its table, its style and every round's scores. */
function playGame({ random, league, n, pool, skills }: GameSetting): FinishedGame {
  const style = pick(random, STYLES);
  const seatCount = pick(random, TABLE_SIZES);
  const teams = random() < 0.1;
  const participants = teams ? teamTable(seatCount) : playersTable({ random, league, pool, seatCount });
  const rounds = style.rounds[0] + whole(random, style.rounds[1] - style.rounds[0]);
  const skillOf = (p: Participant): number => (p.playerId ? (skills[Number(p.playerId.split('p')[1])] ?? 1) : 1);
  return {
    id: toGameId(`l${league}g${n}`),
    templateId: null,
    name: GAME_NAMES[n % GAME_NAMES.length] ?? 'Alpha',
    rulesSnapshot: { ...QUICK_RULES, ...style.rules },
    participants,
    rounds: Array.from({ length: rounds }, (_, i) => ({
      index: i + 1,
      scores: Object.fromEntries(participants.map((p) => [p.id, style.score(random, skillOf(p))])),
    })),
    status: 'finished',
    endReason: 'manual',
    startedAt: n,
    endedAt: n + 1,
  };
}

/** Up to three teams of two guests. */
function teamTable(seatCount: number): Participant[] {
  return Array.from({ length: Math.min(seatCount, 3) }, (_, i) => ({
    id: toParticipantId(`t${i}`),
    members: [{ guestName: `m${i}a` }, { guestName: `m${i}b` }],
    color: i,
  }));
}

/** A random few of the league's players, guests for the rest of the seats. */
function playersTable({
  random,
  league,
  pool,
  seatCount,
}: {
  readonly random: () => number;
  readonly league: number;
  readonly pool: readonly number[];
  readonly seatCount: number;
}): Participant[] {
  const players = [...pool].sort(() => random() - 0.5).slice(0, Math.min(seatCount, pool.length, 1 + whole(random, pool.length - 1)));
  return Array.from({ length: seatCount }, (_, i): Participant => {
    const player = players[i];
    return player === undefined
      ? { id: toParticipantId(`s${i}`), guestName: `g${i}`, color: i }
      : { id: toParticipantId(`s${i}`), playerId: toPlayerId(`l${league}p${player}`), color: i };
  });
}

/** What each seat of a game met and received, from the titles `awarded` and the games `past`. */
function outcomesOf(finished: FinishedGame, past: Past, awarded: readonly Title[]): SeatOutcome[] {
  const t = titleTimeline(finished, past);
  const rows = finalRows(t);
  const lastRank = Math.max(...rows.map((r) => r.rank));
  return rows.map((row) => {
    const band = bandOf(row.rank, t.seats, lastRank);
    const given = awarded.find((a) => a.participantId === row.participant.id);
    const met = qualifiedTitles(t, row.participant.id).filter(({ def }) => TITLE_PLACES[def.id].includes(band));
    return {
      band,
      seats: t.seats,
      opportunities: met.map(({ def }) => def.id),
      registered: past.has(row.participant.id),
      ...(given ? { received: { id: given.id, rarity: given.rarity } } : {}),
    };
  });
}
