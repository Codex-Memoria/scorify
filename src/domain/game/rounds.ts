import { dartsGoal } from '@/domain/rulesets/darts/darts';
import { replayDartsRounds } from '@/domain/rulesets/darts/dartsState';
import { molkkyGoal, replayMolkkyRounds } from '@/domain/rulesets/molkky/molkky';
import { replayYamsRounds } from '@/domain/rulesets/yams/yams';
import { checkEnd } from './endConditions';
import { traitsOf } from './calculators';
import type { Calculator, Game, GameRound, Rules } from './types';
import { asRunning, finishGame } from './lifecycle';
import type { ParticipantId } from './ids';

/** Whether a played round can be scored again by hand; a round whose scores follow from its record is only deleted. */
export function canEditRound(rules: Pick<Rules, 'calculator'>): boolean {
  return !traitsOf(rules).recorded;
}

/**
 * Whether round `index` (1-based) can be deleted. A Belote litige holds points the next deal's winner
 * takes: before the last round, deleting a deal that held them or took them would count them twice or
 * lose them. The last round always goes, the points it took then go to the next deal again.
 */
export function canDeleteRound(game: Pick<Game, 'rounds' | 'rulesSnapshot'>, index: number): boolean {
  if (game.rulesSnapshot.calculator !== 'belote' || index === game.rounds.length) return true;
  return !game.rounds[index - 1]?.held && !game.rounds[index - 2]?.held;
}

/**
 * What `seat` scored in its turn of `round`: none when the round left the seat out, or when it was another
 * seat's throw (Mölkky and darts, one thrower per round, whose other seats count 0 in `scores`).
 */
export function scoreInTurn(round: Readonly<GameRound>, seat: ParticipantId): number | undefined {
  const thrower = round.molkky?.by ?? round.darts?.by;
  if (thrower !== undefined && thrower !== seat) return undefined;
  return round.scores[seat];
}

/** What a calculator records on a round besides its scores. */
export type RoundRecord = Pick<GameRound, 'held' | 'yams' | 'match' | 'molkky' | 'darts' | 'deal' | 'sheet'>;

/** Round `index` (1-based) of `game`; screens only offer rounds that exist, so another index is a bug and throws. */
export function roundAt(game: Readonly<Game>, index: number): GameRound {
  const round = Number.isInteger(index) ? game.rounds[index - 1] : undefined;
  if (!round) throw new Error(`Round ${index} is not in game ${game.id}`);
  return round;
}

/** Throws unless `index` (1-based) is a round of `game`. */
export function assertRoundExists(game: Readonly<Game>, index: number): void {
  roundAt(game, index);
}

/** The rounds followed by a new one holding `scores` and only the records its calculator made. */
export function appendRound(
  rounds: readonly GameRound[],
  scores: Readonly<Record<ParticipantId, number>>,
  { held, yams, match, molkky, darts, deal, sheet }: Readonly<RoundRecord>
): GameRound[] {
  const round: GameRound = {
    index: rounds.length + 1,
    scores,
    ...(held ? { held } : {}),
    ...(yams ? { yams } : {}),
    ...(match ? { match } : {}),
    ...(molkky ? { molkky } : {}),
    ...(darts ? { darts } : {}),
    ...(deal ? { deal } : {}),
    ...(sheet ? { sheet } : {}),
  };
  return [...rounds, round];
}

/** The litiges right after round `index`, which carry on the points it holds; none when it holds nothing. */
function litigesAfter(rounds: readonly GameRound[], index: number): readonly GameRound[] {
  if (!rounds[index - 1]?.held) return [];
  const following = rounds.slice(index);
  const taken = following.findIndex((round) => !round.held);

  return taken === -1 ? following : following.slice(0, taken);
}

/**
 * The round that loses its deal when round `index` is scored again by hand (`rescoreRound`): the one that took the points
 * `index` held, past the litiges in between, if it keeps a deal. Its scores count those points, which its deal would no longer give.
 */
export function dealLostByRescoring(rounds: readonly GameRound[], index: number): number | undefined {
  if (!rounds[index - 1]?.held) return undefined;
  const taking = rounds[index + litigesAfter(rounds, index).length];

  return taking?.deal ? taking.index : undefined;
}

/**
 * The rounds with round `index` scored again by hand, keeping what its calculator recorded except the
 * points a litige held, the deal and the sheet: typed scores cannot say whether the deal is still in dispute,
 * nor follow from the deal or the sheet's lines. The litiges right after it hold its points no more.
 */
export function rescoreRound(rounds: readonly GameRound[], index: number, scores: Readonly<Record<ParticipantId, number>>): GameRound[] {
  const dropped = rounds[index - 1]?.held ?? 0;
  const carrying = new Set(litigesAfter(rounds, index).map((round) => round.index));
  const lost = dealLostByRescoring(rounds, index);

  return rounds.map((round) => {
    if (round.index === index) return typedRound(round, scores);
    if (round.index === lost) return withoutDeal(round);

    return carrying.has(round.index) ? { ...round, held: (round.held ?? 0) - dropped } : round;
  });
}

/** `round` with scores typed by hand: without what only its sheet can give. */
function typedRound({ held: _held, deal: _deal, sheet: _sheet, ...recorded }: GameRound, scores: GameRound['scores']): GameRound {
  return { ...recorded, scores };
}

function withoutDeal({ deal: _deal, ...typed }: GameRound): GameRound {
  return typed;
}

/** The rounds without round `index`, the later ones renumbered. */
export function removeRound(rounds: readonly GameRound[], index: number): GameRound[] {
  return rounds.filter((r) => r.index !== index).map((r, i) => ({ ...r, index: i + 1 }));
}

/** Whether a round of number `index` (1-based) can be put among `rounds`: it is one of theirs or the next, which leaves no gap. */
export function canInsertRound(rounds: readonly GameRound[], index: number): boolean {
  return Number.isInteger(index) && index >= 1 && index <= rounds.length + 1;
}

/**
 * The rounds with `round` put back at its own index, the later ones renumbered: what `removeRound` took out.
 * Throws for an index that leaves a gap: a screen puts back a round it just removed, another is a bug.
 */
export function insertRound(rounds: readonly GameRound[], round: Readonly<GameRound>): GameRound[] {
  if (!canInsertRound(rounds, round.index)) throw new Error(`Round ${round.index} cannot be put back among ${rounds.length} rounds`);
  const at = round.index - 1;
  return [...rounds.slice(0, at), round, ...rounds.slice(at)].map((r, i) => (r.index === i + 1 ? r : { ...r, index: i + 1 }));
}

/**
 * `game` with `played` as its rounds, scored again where they depend on each other, and its end
 * state worked out again, ending at `nowMs` when they end it. A game finished by hand stays finished.
 */
export function withRounds(game: Readonly<Game>, played: readonly GameRound[], nowMs: number): Game {
  const rounds = replayed(game, played);
  if (game.status === 'finished' && game.endReason === 'manual') return { ...game, rounds };
  const next = { ...asRunning(game), rounds };
  const end = checkEnd(next);
  // A finished game whose rounds change keeps the time it first ended.
  return end.ended ? finishGame(next, end.reason, game.status === 'finished' ? game.endedAt : nowMs) : next;
}

/** `played` scored again where a round's scores follow from the rounds before it: Mölkky throws, darts visits, Yams turns. */
function replayed(game: Readonly<Game>, played: readonly GameRound[]): readonly GameRound[] {
  const { calculator } = game.rulesSnapshot;
  return calculator === undefined ? played : REPLAYS[calculator](game, played);
}

type Replay = (game: Readonly<Game>, played: readonly GameRound[]) => readonly GameRound[];

const unchanged: Replay = (_game, played) => played;

const seatIds = (game: Readonly<Game>): ParticipantId[] => game.participants.map((p) => p.id);

/** How each calculator scores its rounds again; not in the traits, which would then import dartsState, itself importing game/scoring. */
const REPLAYS: Readonly<Record<Calculator, Replay>> = {
  tarot: unchanged,
  belote: unchanged,
  coinche: unchanged,
  milleBornes: unchanged,
  uno: unchanged,
  unoFlip: unchanged,
  skyjo: unchanged,
  hearts: unchanged,
  manille: unchanged,
  klaverjas: unchanged,
  skat: unchanged,
  doppelkopf: unchanged,
  yams: (_game, played) => replayYamsRounds(played),
  wins: unchanged,
  finishOrder: unchanged,
  petanque: unchanged,
  palet: unchanged,
  babyfoot: unchanged,
  pingPong: unchanged,
  perPoint: unchanged,
  molkky: (game, played) => replayMolkkyRounds(seatIds(game), played, molkkyGoal(game.rulesSnapshot)),
  darts: (game, played) => replayDartsRounds(seatIds(game), played, dartsGoal(game.rulesSnapshot)),
};
