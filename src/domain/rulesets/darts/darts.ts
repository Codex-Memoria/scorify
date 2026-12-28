import type { Dart, DartsInput, DartsVariants, Rules } from '@/domain/game/types';
import { BOARD_ORDER } from '@/domain/rulesets/darts/board';
import { isNumber, isObject } from '@/lib/guards';
import { itemAt } from '@/lib/list';

/**
 * Darts counted down (301, 501, 701), per the World Darts Federation: each visit of three darts takes
 * its points off the score, which must end at exactly 0. Going below 0, to 1 under double or master
 * out, or to 0 on a dart that may not close is a bust: the visit counts for nothing. Pure functions:
 * a visit's darts in, what it scored and whether it busted or finished out.
 */

/** The darts a player throws in a visit. */
export const DARTS_PER_VISIT = 3;

/** What a game is played to: the score to bring down to exactly 0, and how a player opens and finishes. */
export interface DartsGoal {
  readonly start: number;
  readonly entry: NonNullable<DartsVariants['entry']>;
  readonly exit: NonNullable<DartsVariants['exit']>;
}

/** What a visit did: the points it took off, and whether it busted or finished the game. */
export interface Visit {
  readonly points: number;
  readonly bust: boolean;
  readonly finished: boolean;
}

/** A way to finish, or to set one up, with what ranks it among the others. */
interface Route {
  readonly darts: Dart[];
  /** How hard its darts are to hit, the last one included. */
  readonly cost: number;
  /** 0 when it ends on, or leaves, one of the preferred doubles. */
  readonly offPreferred: number;
  /** Trebles 20 among the darts that set it up, all of a set-up's: a player stays on the treble they already aim at. */
  readonly trebles20: number;
  readonly finishRank: number;
  readonly firstPoints: number;
}

const RING_FACTORS: Readonly<Record<Dart['ring'], number>> = { single: 1, double: 2, triple: 3 };
/** The numbered sectors, 1 to 20. */
export const SECTORS = BOARD_ORDER.length;
/** The bull's sector: 25 as a single, the bullseye (50) as its double; it has no triple. */
export const BULL = 25;
/** A dart off the board. */
export const MISS: Dart = { sector: 0, ring: 'single' };
/** The federation's game, when the table sets no target. */
const DARTS_START = 501;
/** The starts the new game offers: 301 for a short game, the federation's 501, 701 for a long one. */
const DARTS_STARTS: readonly number[] = [301, DARTS_START, 701];
/** The visit limits the new game offers: a quick game, the usual ten turns, a long one. */
const DARTS_VISIT_LIMITS: readonly number[] = [5, 10, 20];
/** The most three darts score (T20 T20 T20): no finish is looked for above it. */
const MAX_VISIT_POINTS = 180;
/** Ways to finish suggested at most. */
const CHECKOUT_COUNT = 3;
// The searches walk every pair or trio of darts: a cache keeps each to once per score, darts left and exit.
const CHECKOUT_CACHE = new Map<string, readonly (readonly Dart[])[]>();
/** Every scoring dart: singles, doubles and triples of 1 to 20, the bull and the bullseye, biggest first. */
const ALL_DARTS: readonly Dart[] = [
  ...Array.from({ length: SECTORS }, (_, i) => i + 1).flatMap((sector) =>
    (['triple', 'double', 'single'] as const).map((ring): Dart => ({ sector, ring }))
  ),
  ...(['single', 'double'] as const).map((ring): Dart => ({ sector: BULL, ring })),
].sort((a, b) => dartPoints(b) - dartPoints(a));

/** The darts a set-up may end on, by their points: every dart but the doubles. */
const SETUP_DARTS_BY_POINTS: ReadonlyMap<number, readonly Dart[]> = ALL_DARTS.filter((dart) => !isDouble(dart)).reduce((byPoints, dart) => {
  byPoints.set(dartPoints(dart), [...(byPoints.get(dartPoints(dart)) ?? []), dart]);
  return byPoints;
}, new Map<number, Dart[]>());

/**
 * The doubles players aim to leave, best first: D20 (« tops ») is in the sector they already aim at,
 * and a dart in a double's single still leaves a double, 20 → 10 → 5, 16 → 8 → 4.
 */
const PREFERRED_DOUBLES: readonly number[] = [20, 16, 8, 12, 18, 10, BULL];
/** Doubles left only when no preferred one is: still even, so a single there leaves a double. */
const SMALL_DOUBLES: readonly number[] = [4, 2];
/** The doubles a set-up may leave, best first: the preferred ones, the small ones, then the others from 19 down to 1. */
const LEAVE_DOUBLES: readonly number[] = [
  ...PREFERRED_DOUBLES,
  ...SMALL_DOUBLES,
  ...[...BOARD_ORDER].sort((a, b) => b - a).filter((sector) => !PREFERRED_DOUBLES.includes(sector) && !SMALL_DOUBLES.includes(sector)),
];
/** How costly a miss is: a missed treble still scores the single, a missed double most often leaves the board. */
const RING_COST: Readonly<Record<Dart['ring'], number>> = { single: 0, triple: 1, double: 2 };
/** The outer bull is smaller than a sector's single, the bullseye the smallest target of all. */
const BULL_COST: Readonly<Record<Dart['ring'], number>> = { single: 1, double: 3, triple: 3 };

/** The game's goal: its target to count down from, else 501, straight in and double out unless the table says otherwise. */
export function dartsGoal(rules: Pick<Rules, 'targetScore' | 'darts'>): DartsGoal {
  const { entry = 'straight', exit = 'double' } = rules.darts ?? {};
  return { start: rules.targetScore ?? DARTS_START, entry, exit };
}

/** The starts a new game offers: 301, 501 and 701, and the saved game's own start among them (1001). */
export function dartsStarts(saved: number | undefined): readonly number[] {
  return withOwn(DARTS_STARTS, saved);
}

/** The visit limits a new game offers: 5, 10 and 20, and the game's own among them (7 from a file). */
export function dartsVisitLimits(own: number | undefined): readonly number[] {
  return withOwn(DARTS_VISIT_LIMITS, own);
}

/** `rules` with each player throwing `visits` at most, or without a visit limit when it is undefined. */
export function withVisitLimit(rules: Readonly<Rules>, visits: number | undefined): Rules {
  const { visits: _previous, ...darts } = rules.darts ?? {};
  return { ...rules, darts: visits === undefined ? darts : { ...darts, visits } };
}

/** `choices`, with `own` in its place among them when it is not one of them. */
function withOwn(choices: readonly number[], own: number | undefined): readonly number[] {
  if (own === undefined || choices.includes(own)) return choices;
  return [...choices, own].sort((a, b) => a - b);
}

/** How the sheet takes a game's darts: whether it offers the ways to finish, and where the darts go in first. */
export interface DartsSheetSettings {
  readonly help: boolean;
  readonly input: DartsInput;
}

/** The game's sheet settings: the ways to finish offered and the board first unless the table says otherwise. */
export function dartsSheetSettings(rules: Pick<Rules, 'darts'>): DartsSheetSettings {
  const { help = true, input = 'board' } = rules.darts ?? {};
  return { help, input };
}

/** Whether `v` is a dart the board has: a sector of 1 to 20 in any ring, the bull as a single or a double, or a miss as a single 0. */
export function isDart(v: unknown): v is Dart {
  if (!isObject(v) || !isNumber(v.sector) || typeof v.ring !== 'string' || !Object.hasOwn(RING_FACTORS, v.ring)) return false;
  if (v.sector === BULL) return v.ring !== 'triple';
  if (v.sector === 0) return v.ring === 'single';
  return Number.isInteger(v.sector) && v.sector >= 1 && v.sector <= SECTORS;
}

/** A dart's points: its sector times its ring, 0 off the board. */
export function dartPoints(dart: Dart): number {
  return dart.sector * RING_FACTORS[dart.ring];
}

/** The points `darts` score together. */
export function dartsPoints(darts: readonly Dart[]): number {
  return darts.reduce((sum, dart) => sum + dartPoints(dart), 0);
}

/**
 * Whether a player with `remaining` to go is in: always under straight in, else once they have
 * scored, since nothing scores before the opening double.
 */
export function isIn(remaining: number, goal: DartsGoal): boolean {
  return goal.entry === 'straight' || remaining < goal.start;
}

/** Whether another dart goes into `visit`, `dartsIn` darts in: it has not busted, finished or used its three darts. */
export function isVisitOpen(visit: Visit, dartsIn: number): boolean {
  return !visit.bust && !visit.finished && dartsIn < DARTS_PER_VISIT;
}

/**
 * The first of a visit's darts that scores, with `remaining` to go: the first unless the player is
 * not in yet under double in, then the opening double; `darts.length` when none scores.
 */
export function firstScoringDart(remaining: number, darts: readonly Dart[], goal: DartsGoal): number {
  if (isIn(remaining, goal)) return 0;
  const opening = darts.findIndex(isDouble);
  return opening === -1 ? darts.length : opening;
}

/** A visit's darts thrown with `remaining` to go; a bust undoes the visit, its opening double included. */
export function playVisit(remaining: number, darts: readonly Dart[], goal: DartsGoal): Visit {
  let left = remaining;
  const bust: Visit = { points: 0, bust: true, finished: false };
  for (const dart of darts.slice(firstScoringDart(remaining, darts, goal))) {
    const after = left - dartPoints(dart);
    if (after === 0) return closes(dart, goal.exit) ? { points: remaining, bust: false, finished: true } : bust;
    if (after < 0 || (after === 1 && goal.exit !== 'straight')) return bust;
    left = after;
  }
  return { points: remaining - left, bust: false, finished: false };
}

/**
 * Up to three ways to finish from `remaining` with `dartsLeft` darts, the last one closing under `exit`, each
 * set of points once, ranked as the checkout charts rank them; none when no finish exists (159, 162… under double out).
 */
export function checkouts(remaining: number, dartsLeft: number, exit: DartsGoal['exit']): readonly (readonly Dart[])[] {
  // Out of a visit's reach: nothing to look for, and the cache, set-ups included, stays within 2 × 180 × 3 × 3 entries.
  if (remaining < 1 || remaining > MAX_VISIT_POINTS || dartsLeft < 1) return [];
  const darts = Math.min(dartsLeft, DARTS_PER_VISIT);
  const key = `${remaining}:${darts}:${exit}`;
  const known = CHECKOUT_CACHE.get(key);
  if (known) return known;
  const found = findCheckouts(remaining, darts, exit);
  CHECKOUT_CACHE.set(key, found);
  return found;
}

/** Up to three ways to leave a double with `dartsLeft` darts, for a score they cannot finish; none under straight out, where any dart finishes. */
export function setupShots(remaining: number, dartsLeft: number, exit: DartsGoal['exit']): readonly (readonly Dart[])[] {
  if (exit === 'straight' || remaining < 1 || remaining > MAX_VISIT_POINTS || dartsLeft < 1) return [];
  const darts = Math.min(dartsLeft, DARTS_PER_VISIT);
  const key = `setup:${remaining}:${darts}:${exit}`;
  const known = CHECKOUT_CACHE.get(key);
  if (known) return known;
  // The easiest darts first, then the double left: a preferred one, a small one, any other (41 with one dart: 1, leaving 40; 7: 3, leaving 4).
  const found = best(
    counts(darts)
      .flatMap((count) => leavesOf(remaining, count))
      .sort(byPreference)
  );
  CHECKOUT_CACHE.set(key, found);
  return found;
}

/**
 * Every `count` darts but doubles, which a miss takes off the board, that leave a double from
 * `remaining`, ranked by the double left: the preferred ones, the small ones, then any other. Leaving
 * the bull's 50 counts as hard as finishing on it, so 98 with one dart is T20, leaving 38.
 * The last dart is looked up by its points, so three darts walk 1,953 pairs rather than 41,664 trios.
 */
function leavesOf(remaining: number, count: number): Route[] {
  return setups(count - 1).flatMap((setup) => {
    if (setup.some(isDouble)) return [];
    const rest = remaining - dartsPoints(setup);
    return LEAVE_DOUBLES.flatMap((sector, rank) =>
      (SETUP_DARTS_BY_POINTS.get(rest - sector * 2) ?? []).map((last) => {
        const route = routeOf([...setup, last], undefined, { preferred: rank < PREFERRED_DOUBLES.length, finishRank: rank });
        return sector === BULL ? { ...route, cost: route.cost + BULL_COST.double - RING_COST.double } : route;
      })
    );
  });
}

function findCheckouts(remaining: number, dartsLeft: number, exit: DartsGoal['exit']): Dart[][] {
  // Any dart closing under straight out, a player there throws big singles first, however many it takes.
  if (exit === 'straight') {
    const routes = best(
      counts(dartsLeft)
        .flatMap((count) => routesOf(remaining, count, exit))
        .sort(byPreference)
    );
    return routes.map((darts) => [...darts].sort((a, b) => dartPoints(b) - dartPoints(a)));
  }
  // Elsewhere they throw for the finish they can make soonest; a longer way stands only beside the bull,
  // which few hit at will: 50 is the bull, then 10 D20.
  for (let count = 1; count <= dartsLeft; count++) {
    const routes = routesOf(remaining, count, exit);
    if (routes.length === 0) continue;
    const longer = count < dartsLeft && routes.every(throughBull) ? routesOf(remaining, count + 1, exit) : [];
    return best([...routes.sort(byPreference), ...longer.sort(byPreference)]);
  }
  return [];
}

/** The first `CHECKOUT_COUNT` of `routes`, ranked, each set of points once: « 20 » but not also « D10 », « 1 20 » but not « 20 1 ». */
function best(routes: readonly Route[]): Dart[][] {
  const seen = new Set<string>();
  const kept: Dart[][] = [];
  for (const route of routes) {
    const key = route.darts
      .map(dartPoints)
      .sort((a, b) => a - b)
      .join(' ');
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(route.darts);
    if (kept.length === CHECKOUT_COUNT) break;
  }
  return kept;
}

function counts(dartsLeft: number): number[] {
  return Array.from({ length: dartsLeft }, (_, i) => i + 1);
}

function throughBull(route: Route): boolean {
  return route.darts.some((dart) => dart.sector === BULL);
}

/** Every finish of `remaining` in exactly `count` darts. */
function routesOf(remaining: number, count: number, exit: DartsGoal['exit']): Route[] {
  return setups(count - 1).flatMap((setup) => {
    const rest = remaining - dartsPoints(setup);
    return ALL_DARTS.filter((dart) => dartPoints(dart) === rest && closes(dart, exit)).map((finisher) =>
      routeOf(setup, finisher, { preferred: isPreferredDouble(finisher), finishRank: finishRankOf(finisher) })
    );
  });
}

/** `setup` then the `last` dart that closes, or a set-up alone, ranked by what it ends on or leaves. */
function routeOf(
  setup: Dart[],
  last: Dart | undefined,
  { preferred, finishRank }: { readonly preferred: boolean; readonly finishRank: number }
): Route {
  const darts = last ? [...setup, last] : setup;
  return {
    darts,
    cost: darts.reduce((sum, dart) => sum + dartCost(dart), 0),
    offPreferred: preferred ? 0 : 1,
    trebles20: setup.filter((dart) => dart.sector === 20 && dart.ring === 'triple').length,
    finishRank,
    firstPoints: dartPoints(itemAt(darts, 0, 'First dart of a route')),
  };
}

// The checkout charts' order: the easiest darts, the fewest, a preferred double, staying on the treble 20,
// the best double, then the biggest first dart.
function byPreference(a: Route, b: Route): number {
  return (
    a.cost - b.cost ||
    a.darts.length - b.darts.length ||
    a.offPreferred - b.offPreferred ||
    b.trebles20 - a.trebles20 ||
    a.finishRank - b.finishRank ||
    b.firstPoints - a.firstPoints
  );
}

/** How hard `dart` is to hit: its ring's cost, or the bull's. */
function dartCost(dart: Dart): number {
  return dart.sector === BULL ? BULL_COST[dart.ring] : RING_COST[dart.ring];
}

function isPreferredDouble(dart: Dart): boolean {
  return isDouble(dart) && PREFERRED_DOUBLES.includes(dart.sector);
}

/** The preferred doubles first, then the small ones, the others from 19 down to 1, then a closing treble or single, biggest first. */
function finishRankOf(dart: Dart): number {
  const ranked = [...PREFERRED_DOUBLES, ...SMALL_DOUBLES];
  const rank = ranked.indexOf(dart.sector);
  if (isDouble(dart)) return rank >= 0 ? rank : ranked.length + SECTORS - dart.sector;
  return ranked.length + SECTORS + MAX_VISIT_POINTS - dartPoints(dart);
}

/** Every `count` darts, biggest first and each set once (T20 1, never 1 T20 too), from the `from`th dart down. */
function setups(count: number, from = 0): Dart[][] {
  if (count === 0) return [[]];
  return ALL_DARTS.slice(from).flatMap((dart, i) => setups(count - 1, from + i).map((rest) => [dart, ...rest]));
}

function isDouble(dart: Dart): boolean {
  return dart.ring === 'double' && dart.sector > 0;
}

/** Whether `dart` may end the game under `exit`. */
function closes(dart: Dart, exit: DartsGoal['exit']): boolean {
  if (exit === 'straight') return dart.sector > 0;
  if (exit === 'master') return dart.sector > 0 && dart.ring !== 'single';
  return isDouble(dart);
}
