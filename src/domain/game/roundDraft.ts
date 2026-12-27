import { parseScore } from '@/lib/parseNumber';
import { traitsOf } from './calculators';
import { decidedWinnerOf } from './decidedWinner';
import type { EndCheck } from './endConditions';
import { checkEnd } from './endConditions';
import { rescoreRound } from './rounds';
import type { RoundBalance, ScoreError } from './scoring';
import { rankTotals, roundBalance, totalOf, totals, totalsAfter, validateScore, withNextRound } from './scoring';
import type { Game } from './types';
import type { ParticipantId } from './ids';

/**
 * The round being typed, worked out from the text in each field: what each score is, which one is
 * deduced from the round total, what is wrong and whether validating ends the game. Pure, so the
 * round screen only keeps the typed text and renders this.
 */

/** Where a round's entry starts from: its number, whether it corrects a saved round, and the totals before it. */
export interface RoundSetup {
  /** 1-based number of the round being typed or corrected. */
  readonly roundNumber: number;
  readonly isEditing: boolean;
  /** Totals before this round (for a correction: of the rounds before it). */
  readonly before: Readonly<Record<ParticipantId, number>>;
}

/**
 * First place once the round is validated: the seats ranked first (several when tied, one when its calculator decided the winner) and their total.
 * A correction counts the rounds up to the corrected one only.
 */
export interface Lead {
  readonly ids: readonly ParticipantId[];
  readonly total: number;
}

/** The round worked out from the typed text: the scores, the deduced one, what is wrong and whether validating ends the game. */
export interface RoundDraft extends RoundBalance {
  /** Each participant's score as typed, null when it is not a whole number. */
  readonly parsed: Readonly<Record<ParticipantId, number | null>>;
  /** The score saved for each participant (unreadable ones count as 0 until fixed). */
  readonly scores: Readonly<Record<ParticipantId, number>>;
  /** Each seat's total once these scores are added to the totals before the round. */
  readonly after: Readonly<Record<ParticipantId, number>>;
  readonly problems: readonly { readonly participantId: ParticipantId; readonly error: ScoreError }[];
  /** Whether validating ends the game, and why. */
  readonly end: EndCheck;
  /** Whether every seat has a readable score, typed or deduced; until then the round's outcome is not settled. */
  readonly isSettled: boolean;
  /** First place after this round; none while nobody has scored, or while an untyped seat's 0 would lead where the lowest wins. */
  readonly lead: Lead | undefined;
  /** Who wins once validating ends the game (winnerOf), on every round, those after a corrected one included; none while it goes on, and at darts. */
  readonly winner: Lead | undefined;
}

/** Sets up typing the next round, or correcting the round whose index is `editIndex` when the game has one. */
export function roundSetup(game: Game, editIndex?: number): RoundSetup {
  const edited = editIndex !== undefined && game.rounds.some((r) => r.index === editIndex);
  const roundNumber = edited ? editIndex : game.rounds.length + 1;
  const previous = { ...game, rounds: game.rounds.filter((r) => r.index < roundNumber) };
  return {
    roundNumber,
    isEditing: edited,
    before: totals(previous),
  };
}

/** Who ranks first on `sums`, the totals of every seat, under the game's win condition; none while nobody has scored. */
function leadOf(game: Readonly<Game>, sums: Readonly<Record<ParticipantId, number>>): Lead | undefined {
  if (Object.values(sums).every((total) => total === 0)) return undefined;
  const first = rankTotals(game.participants, { sums, last: undefined, rules: game.rulesSnapshot }).filter((row) => row.rank === 1);
  const [top] = first;
  return top ? { ids: first.map((row) => row.participant.id), total: top.total } : undefined;
}

/** Who wins `game` once its end is reached: the winner its calculator decided, else the seats ranked first on the totals, none where the calculator names nobody. */
export function winnerOf(game: Readonly<Game>): Lead | undefined {
  const winner = decidedWinnerOf(game);
  if (winner !== undefined) return { ids: [winner], total: totalOf(totals(game), winner) };
  if (traitsOf(game.rulesSnapshot).winnerBy === 'nobody') return undefined;

  return leadOf(game, totals(game));
}

/** A seat's score as read from its field, null when it is not a whole number. */
interface Field {
  readonly id: ParticipantId;
  readonly value: number | null;
}

/** Reads the round from the `text` of each field; `entered` holds the seats whose score was typed or adjusted by hand. */
export function roundDraft(
  game: Readonly<Game>,
  {
    setup,
    text,
    entered,
  }: {
    readonly setup: Readonly<RoundSetup>;
    readonly text: Readonly<Record<ParticipantId, string>>;
    readonly entered: ReadonlySet<ParticipantId>;
  }
): RoundDraft {
  const ids = game.participants.map((p) => p.id);
  const typed: readonly Field[] = ids.map((id) => ({ id, value: parseScore(text[id] ?? '') }));
  const balance = roundBalance(ids, { scores: byId(typed), entered, total: game.rulesSnapshot.roundTotal });
  const { auto } = balance;
  const fields = auto ? typed.map((f) => (f.id === auto.participantId ? { id: f.id, value: auto.value } : f)) : typed;

  const problems: RoundDraft['problems'][number][] = [];
  const scores: Record<ParticipantId, number> = {};
  for (const { id, value } of fields) {
    const error = value === null ? 'notInteger' : validateScore(value, game.rulesSnapshot);
    if (error) problems.push({ participantId: id, error });
    scores[id] = value ?? 0;
  }

  const after = totalsAfter(setup.before, scores, game);
  const isSettled = fields.every((f) => f.value !== null && (entered.has(f.id) || f.id === auto?.participantId));
  const played = playedWith(game, setup, scores);
  const end = checkEnd(played);
  const isDecided = isSettled || game.rulesSnapshot.winCondition === 'highest';
  return {
    parsed: byId(fields),
    scores,
    after,
    ...balance,
    problems,
    end,
    isSettled,
    lead: isDecided ? leadOf(game, after) : undefined,
    winner: end.ended && isDecided ? winnerOf(played) : undefined,
  };
}

/** `game` once the round being typed is validated: a correction replaces its round, the later ones kept (decision 0025). */
function playedWith(game: Readonly<Game>, { isEditing, roundNumber }: Readonly<RoundSetup>, scores: Readonly<Record<ParticipantId, number>>): Game {
  return isEditing ? { ...game, rounds: rescoreRound(game.rounds, roundNumber, scores) } : withNextRound(game, scores);
}

const byId = (fields: readonly Field[]): Record<ParticipantId, number | null> => Object.fromEntries(fields.map((f) => [f.id, f.value]));
