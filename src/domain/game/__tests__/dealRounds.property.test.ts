import { describe, expect, it } from '@jest/globals';
import { decodeGame } from '@/domain/decode/decodeGame';
import { appendDeal, canRestoreRound, dealLockOf, replaceDeal } from '@/domain/game/dealRounds';
import type { ParticipantId } from '@/domain/game/ids';
import { toParticipantId } from '@/domain/game/ids';
import { appendRound, canDeleteRound, insertRound, removeRound, rescoreRound } from '@/domain/game/rounds';
import type { BeloteVariants, CoincheVariants, DealRecord, GameRound, Rules, RunningGame } from '@/domain/game/types';
import type { Announcement, BeloteDeal, Trump } from '@/domain/rulesets/belote/belote';
import {
  announcementTotal,
  announcementValues,
  beloteScore,
  COINCHE_BIDS,
  COINCHE_TRUMPS,
  coincheScore,
  maxBelotes,
  SUITS,
} from '@/domain/rulesets/belote/belote';
import { sameData } from '@/lib/equal';
import { seededRandom } from '@/lib/random';
import { aBeloteGame } from '@/test/aBeloteGame';
import { required } from '@/test/required';
import { bySeat } from '@/test/seats';

/**
 * What the property models of the games service, which it does not call: the round last deleted that a later move
 * may put back (`State.removed`), the deletion and the putting back as `roundCases.ts` makes them from `canDeleteRound`,
 * `removeRound`, `canRestoreRound` and `insertRound`, and a round typed by hand. Appending, replacing and correcting a
 * round call the domain functions the service calls.
 */

type Counting = 'belote' | 'coinche';

const SEATS: readonly ParticipantId[] = [toParticipantId('a'), toParticipantId('b')];
const GAMES = 200;
const MOVES = 16;

/** What a move did, counted over every game so that the test cannot pass on moves that never reach the cases that matter. */
const OUTCOMES = [
  'appended',
  'replaced',
  'noDeal',
  'diverged',
  'litigeTaken',
  'litigeNotLast',
  'rescored',
  'deleted',
  'restored',
  'notRestored',
  'typed',
  'rescoredByVariant',
  'reordered',
  'nothingToDo',
] as const;
type Outcome = (typeof OUTCOMES)[number];
/** The moves a litige causes: Coinche holds none. */
const AT_BELOTE_ALONE: readonly Outcome[] = ['litigeTaken', 'litigeNotLast', 'notRestored'];
/** The moves that leave the rounds as they were. */
const REFUSED: readonly Outcome[] = ['noDeal', 'diverged', 'litigeTaken', 'litigeNotLast', 'notRestored', 'nothingToDo'];

/** The game, the round last deleted, and every deal that has stopped giving its round's scores since the game began. */
interface State {
  readonly game: RunningGame;
  readonly removed: GameRound | undefined;
  readonly diverged: ReadonlySet<DealRecord>;
}

/** What a move did, and the round it put a deal in, if any. */
interface Move {
  readonly next: Pick<State, 'game' | 'removed'>;
  readonly outcome: Outcome;
  readonly dealt?: number;
}

describe.each<Counting>(['belote', 'coinche'])('the deals of %s rounds, played, replaced, corrected by hand and deleted', (counting) => {
  it('hold what their rounds were played with, and what they give today is told by the lock', () => {
    const problems: string[] = [];
    const outcomes = new Map<string, number>();

    for (let seed = 0; seed < GAMES; seed++) {
      const move = moveOf(counting, seededRandom(`${counting}-${seed}`));
      let state: State = {
        game: aBeloteGame({ calculator: counting, rules: variantsOf(counting, seededRandom(`rules-${seed}`)) }),
        removed: undefined,
        diverged: new Set(),
      };
      for (let step = 0; step < MOVES; step++) {
        const where = `${counting} game ${seed}, move ${step}`;
        const before = JSON.stringify(state.game.rounds);
        const { next, outcome, dealt } = move(state);
        outcomes.set(outcome, (outcomes.get(outcome) ?? 0) + 1);
        const diverged = divergedDealsOf(next.game);
        problems.push(...problemsOf(next.game, diverged).map((problem) => `${where} (${outcome}): ${problem}`));
        // A move refused leaves the rounds as they were.
        if (REFUSED.includes(outcome) && JSON.stringify(next.game.rounds) !== before)
          problems.push(`${where} (${outcome}) changed the rounds it refused`);
        // A deal put in by a move is scored as the game scores it today.
        const placed = dealt === undefined ? undefined : next.game.rounds[dealt - 1]?.deal;
        if (placed && diverged.has(placed)) problems.push(`${where} (${outcome}): round ${dealt} was put in without holding its deal`);
        // Only a change of variants, or a round put back after one, makes a deal stop giving what its round was played with.
        const fresh = [...diverged].filter((deal) => !state.diverged.has(deal));
        if (outcome !== 'rescoredByVariant' && outcome !== 'restored' && fresh.length > 0)
          problems.push(`${where} (${outcome}): ${fresh.length} deal(s) diverged`);
        if (placed && isLitigeWithExtras(placed)) outcomes.set('litigeWithExtras', (outcomes.get('litigeWithExtras') ?? 0) + 1);
        state = { ...next, diverged: new Set([...state.diverged, ...diverged]) };
      }
    }

    expect(problems).toEqual([]);
    const expected: readonly string[] = [
      ...OUTCOMES.filter((outcome) => counting === 'belote' || !AT_BELOTE_ALONE.includes(outcome)),
      ...(counting === 'belote' ? ['litigeWithExtras'] : []),
    ];
    expect(expected.filter((outcome) => !outcomes.has(outcome))).toEqual([]);
  });
});

/** A tie at 81 that a belote or an announcement is part of. */
const isLitigeWithExtras = ({ takerPoints, capot, belotes, announced }: DealRecord): boolean =>
  takerPoints === 81 && capot === 'none' && (Object.keys(belotes).length > 0 || Object.keys(announced).length > 0);

/** One random move on a state: the next state and what was done. */
function moveOf(counting: Counting, rand: () => number): (state: State) => Move {
  const int = (n: number): number => Math.floor(rand() * n);
  const stay = ({ game, removed }: State, rounds: readonly GameRound[], outcome: Outcome, dealt?: number): Move => ({
    next: { game: { ...game, rounds }, removed },
    outcome,
    ...(dealt === undefined ? {} : { dealt }),
  });

  return (state) => {
    const { game } = state;
    const roll = rand();
    const index = 1 + int(Math.max(1, game.rounds.length));
    if (roll < 0.3 || game.rounds.length === 0) return stay(state, appendDeal(game, randomDeal(counting, rand)), 'appended', game.rounds.length + 1);
    if (roll < 0.55) return replaceMove(state, index, randomDeal(counting, rand));
    if (roll < 0.65) return stay(state, rescoreRound(game.rounds, index, bySeat({ a: int(300), b: int(300) })), 'rescored');
    if (roll < 0.74) return deleteMove(state, index);
    if (roll < 0.82) return restoreMove(state);
    if (roll < 0.87) {
      const held = rand() < 0.3 ? 1 + int(100) : undefined;
      return stay(state, appendRound(game.rounds, bySeat({ a: int(300), b: int(300) }), held ? { held } : {}), 'typed');
    }
    if (roll < 0.94) {
      const rulesSnapshot = { ...game.rulesSnapshot, ...variantsOf(counting, rand) };
      return { next: { game: { ...game, rulesSnapshot }, removed: state.removed }, outcome: 'rescoredByVariant' };
    }
    return { next: { game: { ...game, participants: [...game.participants].reverse() }, removed: state.removed }, outcome: 'reordered' };
  };
}

function replaceMove(state: State, index: number, deal: DealRecord): Move {
  const edit = replaceDeal(state.game, index, deal);

  return edit.ok
    ? { next: { game: { ...state.game, rounds: edit.rounds }, removed: state.removed }, outcome: 'replaced', dealt: index }
    : { next: state, outcome: edit.reason };
}

function deleteMove(state: State, index: number): Move {
  const round = state.game.rounds[index - 1];
  if (!round || !canDeleteRound(state.game, index)) return { next: state, outcome: 'nothingToDo' };

  return { next: { game: { ...state.game, rounds: removeRound(state.game.rounds, index) }, removed: round }, outcome: 'deleted' };
}

/** Puts the round last deleted back, as the service does: unless a deal after it would no longer hold. */
function restoreMove({ game, removed }: State): Move {
  if (!removed || removed.index > game.rounds.length + 1) return { next: { game, removed }, outcome: 'nothingToDo' };
  if (!canRestoreRound(game, removed)) return { next: { game, removed }, outcome: 'notRestored' };

  return { next: { game: { ...game, rounds: insertRound(game.rounds, removed) }, removed: undefined }, outcome: 'restored' };
}

/**
 * The deals that do not give their round's scores and held points today, replayed from the stored rounds with the public
 * scoring alone: each round carries what the round before it held, as stored.
 */
function divergedDealsOf(game: RunningGame): Set<DealRecord> {
  const diverged = new Set<DealRecord>();
  let carried = 0;
  for (const round of game.rounds) {
    if (round.deal) {
      const expected = replayed(game, round.deal, carried);
      if (!sameData(round.scores, expected.scores) || (round.held ?? 0) !== (expected.held ?? 0)) diverged.add(round.deal);
    }
    carried = game.rulesSnapshot.calculator === 'coinche' ? 0 : (round.held ?? 0);
  }

  return diverged;
}

/** Every way `game` fails to hold together: not decodable as stored, badly numbered, or a lock that does not say what the replay says. */
function problemsOf(game: RunningGame, diverged: ReadonlySet<DealRecord>): string[] {
  const problems: string[] = [];
  const decoded = decodeGame(JSON.parse(JSON.stringify(game)));
  if (!decoded.ok) problems.push(`does not decode: ${decoded.error.message}`);
  else if (!sameData(decoded.value, game)) problems.push('does not decode to what was stored');
  game.rounds.forEach((round, i) => {
    if (round.index !== i + 1) problems.push(`round ${i + 1} is numbered ${round.index}`);
    const lock = dealLockOf(game, round.index);
    if ((lock === 'diverged') !== (round.deal !== undefined && diverged.has(round.deal)))
      problems.push(`round ${round.index} is locked ${lock}, the replay says otherwise`);
    if ((lock === 'noDeal') !== (round.deal === undefined))
      problems.push(`round ${round.index} is locked ${lock} but ${round.deal ? 'has' : 'has no'} deal`);
  });

  return problems;
}

/** What `deal` scores, worked out from its fields and the public scoring alone, with `carried` points going to the winner. */
function replayed(game: RunningGame, deal: DealRecord, carried: number): { scores: Record<string, number>; held: number | undefined } {
  const defense = required(
    SEATS.find((seat) => seat !== deal.taker),
    'the defence'
  );
  const belotes = (seat: ParticipantId): number => deal.belotes[seat] ?? 0;
  const announced = (seat: ParticipantId): number => announcementTotal(deal.announced[seat] ?? [], deal.trump);
  const beloteDeal: BeloteDeal = {
    points: deal.takerPoints,
    capot: deal.capot,
    belotes: { taker: belotes(deal.taker), defense: belotes(defense) },
    announcements: { taker: announced(deal.taker), defense: announced(defense) },
  };
  const result =
    game.rulesSnapshot.calculator === 'coinche' && deal.bid
      ? coincheScore({ ...beloteDeal, ...deal.bid }, game.rulesSnapshot.coinche)
      : beloteScore(beloteDeal, game.rulesSnapshot.belote, carried);

  return { scores: { [deal.taker]: result.taker, [defense]: result.defense }, held: result.held };
}

/**
 * A deal of either seat: a litige now and then, with a belote against an announcement of the same worth as often
 * as with none, a capot rarely, whatever the trump allows.
 */
function randomDeal(counting: Counting, rand: () => number): DealRecord {
  const int = (n: number): number => Math.floor(rand() * n);
  const pick = <T>(list: readonly T[]): T => required(list[int(list.length)], 'an item to pick');
  const taker = pick(SEATS);
  const other = required(
    SEATS.find((seat) => seat !== taker),
    'the other seat'
  );
  const trump: Trump | undefined = rand() < 0.15 ? undefined : pick<Trump>(counting === 'coinche' ? COINCHE_TRUMPS : SUITS);
  const capot = rand() < 0.1 ? pick(['taker', 'defense'] as const) : 'none';
  const litige = capot === 'none' && rand() < 0.25;
  const belotes: Record<ParticipantId, number> = {};
  const announced: Record<ParticipantId, Announcement[]> = {};
  if (litige && maxBelotes(trump) > 0 && rand() < 0.5) {
    // A belote on one side against a tierce on the other: 20 each, so that both sides at 81 still tie.
    const holder = pick(SEATS);
    belotes[holder] = 1;
    announced[holder === taker ? other : taker] = ['tierce'];
  } else if (!litige) {
    for (let n = int(maxBelotes(trump) + 1); n > 0; n--) {
      const seat = pick(SEATS);
      belotes[seat] = (belotes[seat] ?? 0) + 1;
    }
    for (const seat of SEATS) {
      const keys = Array.from({ length: int(3) }, () => pick(announcementValues(trump)).key);
      if (keys.length > 0) announced[seat] = keys;
    }
  }
  const bid = counting === 'coinche' ? { bid: { contract: pick(COINCHE_BIDS), coinche: pick(['none', 'coinche', 'surcoinche'] as const) } } : {};
  const takerPoints = { taker: 162, defense: 0, none: litige ? 81 : int(163) }[capot];

  return { taker, takerPoints, capot, ...(trump ? { trump } : {}), belotes, announced, ...bid };
}

/** The variants a game is played by, drawn so that the scoring is tried both ways. */
function variantsOf(counting: Counting, rand: () => number): Partial<Rules> {
  const flip = (): boolean => rand() < 0.5;
  const belote: BeloteVariants = {
    failedAnnouncements: (['defense', 'kept', 'lost'] as const)[Math.floor(rand() * 3)] ?? 'defense',
    failedBelote: flip() ? 'holder' : 'defense',
    roundToTen: flip(),
  };
  if (counting === 'belote') return { belote };
  const coinche: CoincheVariants = {
    ...belote,
    madeScore: flip() ? 'bidPlusPoints' : 'bidOnly',
    capotScore: flip() ? 'bidPlusPoints' : 'bidOnly',
    failedBase: flip() ? 160 : 162,
    multiplies: flip() ? 'all' : 'bid',
    beloteHelpsBid: flip(),
    multipliesAnnouncements: flip(),
    defenseKeepsPoints: flip(),
  };

  return { coinche };
}
