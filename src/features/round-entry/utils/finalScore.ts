import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import type { RankingEntry } from '@/domain/game/scoring';
import { ranking, validateScore } from '@/domain/game/scoring';
import { isTeam } from '@/domain/game/teams';
import type { Participant, Rules } from '@/domain/game/types';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { Dict } from '@/i18n';
import { formatList } from '@/lib/format';
import { isPresent } from '@/lib/list';

/** The totals typed on the final sheet, read and ranked. */
export interface FinalTotals {
  readonly rules: Rules;
  readonly participants: readonly Participant[];
  readonly values: Readonly<Record<ParticipantId, number | null>>;
  readonly ranked: readonly RankingEntry[];
}

/** Each seat's total as a round score, 0 until it is typed. */
export function typedScores(participants: readonly Participant[], values: FinalTotals['values']): Record<ParticipantId, number> {
  return Object.fromEntries(participants.map((p) => [p.id, values[p.id] ?? 0]));
}

/** The typed totals with the ranking they make so far. */
export function finalTotalsOf(rules: Rules, participants: readonly Participant[], values: FinalTotals['values']): FinalTotals {
  const rounds = [{ index: 1, scores: typedScores(participants, values) }];

  return { rules, participants, values, ranked: ranking({ participants, rounds, rulesSnapshot: rules }) };
}

/** A total typed and readable that the game's rules accept. */
export function isAccepted(value: number | null | undefined, rules: Pick<Rules, 'allowNegative'>): value is number {
  return isPresent(value) && validateScore(value, rules) === null;
}

/** A refused total first, then how many are left to type, then the tie or the winner. */
export function finalVerdict(tr: Dict, name: NameOf, { rules, participants, values, ranked }: FinalTotals): DealVerdictView {
  const typed = participants.flatMap((player) => {
    const total = values[player.id];

    return isPresent(total) ? [{ player, total }] : [];
  });
  // A typed total the game's rules refuse (a negative one when negatives are off) holds the game up.
  for (const { player, total } of typed) {
    const error = validateScore(total, rules);
    if (error) return { text: tr.common.labelled(name(player), tr.errors[error]), tone: 'danger' };
  }
  const top = ranked.filter((r) => r.rank === 1);
  const [winner] = top;
  if (typed.length < participants.length || !winner) return { text: tr.finalScore.left(participants.length - typed.length), tone: 'muted' };
  if (top.length > 1)
    return {
      text: tr.finalScore.tie(
        formatList(
          top.map((r) => name(r.participant)),
          tr.round.and
        )
      ),
      tone: 'plain',
    };
  const wins = isTeam(winner.participant) ? tr.finalScore.winsTeam : tr.finalScore.wins;
  return { text: wins(name(winner.participant), tr.format.score(winner.total)), tone: 'success' };
}
