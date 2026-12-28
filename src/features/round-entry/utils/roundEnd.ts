import { checkEnd } from '@/domain/game/endConditions';
import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import type { Lead, RoundDraft } from '@/domain/game/roundDraft';
import { winnerOf } from '@/domain/game/roundDraft';
import type { RoundRecord } from '@/domain/game/rounds';
import { appendRound, rescoreRound, withRounds } from '@/domain/game/rounds';
import { seatOf } from '@/domain/game/seats';
import { isTeam } from '@/domain/game/teams';
import type { Game, GameRound, Rules } from '@/domain/game/types';
import type { FinalRoundNotice } from '@/utils/finalRoundNotice';
import { finalRoundNotice } from '@/utils/finalRoundNotice';

/** The seats ranked first once validating ends the game, and their total. */
export interface RoundOutcome {
  readonly names: readonly string[];
  readonly total: number;
  /** The sole winner is a team, whose name no verb of the verdict can agree with. */
  readonly team?: true;
}

/**
 * Why validating ends the game: the seats that reach the target, or the last round; with who wins
 * when it is known (the darts sheet has no outcome and keeps the generic warning).
 * `calculator` is the game's, so the warning names the round as the game does; none says « round ».
 */
export type RoundEnd = Readonly<Pick<Rules, 'calculator'>> &
  (
    | {
        readonly reason: 'target';
        readonly who: readonly string[];
        readonly target: number;
        /** A team is among `who`: the sentence names it with no verb. */
        readonly team?: true;
        readonly outcome?: RoundOutcome | undefined;
        /** The game stops on the spot: the seats after the one that reaches the target do not play. */
        readonly immediate?: true;
      }
    | { readonly reason: 'last'; readonly outcome?: RoundOutcome | undefined }
  );

/**
 * What the round being entered does to the game: who reaches the target, or that it ends otherwise;
 * nothing while it goes on, nor in a finished game, which a correction does not end a second time.
 */
export function roundEndOf(
  game: Readonly<Game>,
  { end, winner, isSettled }: Readonly<Pick<RoundDraft, 'end' | 'winner' | 'isSettled'>>,
  name: NameOf
): RoundEnd | undefined {
  if (!end.ended || game.status === 'finished') return undefined;
  // The winner is a verdict: not named while a seat has no score, where its 0 could be the best.
  const outcome = isSettled && winner ? outcomeOf(game, winner, name) : undefined;
  const { calculator, targetScore: target } = game.rulesSnapshot;
  const counted = calculator ? { calculator } : {};
  if (end.reason === 'target' && target !== undefined && !end.inFinalRound) {
    const reachers = end.reachedBy.map((pid) => seatOf(game, pid));
    return {
      reason: 'target',
      ...counted,
      who: reachers.map(name),
      target,
      outcome,
      ...(reachers.some(isTeam) ? { team: true } : {}),
      ...(end.immediate ? { immediate: true } : {}),
    };
  }
  // The last turn ends the game as the last round does, whoever is at the target in it.
  return { reason: 'last', ...counted, outcome };
}

/** The seats `winner` ranks first, named, with their total. */
function outcomeOf(game: Readonly<Game>, winner: Readonly<Lead>, name: NameOf): RoundOutcome {
  const winners = winner.ids.map((id) => seatOf(game, id));

  return { names: winners.map(name), total: winner.total, ...(winners.length === 1 && winners.every(isTeam) ? { team: true as const } : {}) };
}

/**
 * The last turn the round being entered gives: who reaches the target and who plays again. It
 * does not end the game, so it is a notice apart from `RoundEnd`, which makes the button confirm.
 */
export function finalRoundNoticeOf(game: Readonly<Game>, { end }: Readonly<Pick<RoundDraft, 'end'>>, name: NameOf): FinalRoundNotice | undefined {
  if (end.ended || !end.finalRound || game.status === 'finished') return undefined;
  return finalRoundNotice(game, end.finalRound, name);
}

/**
 * What validating `scores` and the calculator's `record` does to the game, as the next round or in place of
 * round `replaceIndex`, worked out as the service saves it, rounds replayed.
 */
export function roundEndAfter(
  game: Readonly<Game>,
  scores: Readonly<Record<ParticipantId, number>>,
  { replaceIndex, ...record }: Readonly<RoundRecord & { readonly replaceIndex?: number }>,
  name: NameOf
): RoundEnd | undefined {
  const rounds = replaceIndex === undefined ? appendRound(game.rounds, scores, record) : rescoreRound(game.rounds, replaceIndex, scores);

  return roundEndOfRounds(game, rounds, name);
}

/** What saving `rounds` as the game's rounds does to the game, worked out as the service saves them, rounds replayed. */
export function roundEndOfRounds(game: Readonly<Game>, rounds: readonly GameRound[], name: NameOf): RoundEnd | undefined {
  // The end does not depend on the clock: the date given only stamps the finished game dropped here.
  const played = withRounds(game, rounds, 0);
  const end = checkEnd(played);
  // Every seat is scored by a calculator, so the winner is always settled.
  return roundEndOf(game, { end, winner: winnerOf(played), isSettled: true }, name);
}
