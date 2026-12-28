import type { ParticipantId } from '@/domain/game/ids';
import type { BabyfootDraft, BabyfootRules } from '@/domain/rulesets/match/babyfoot';
import { babyfootMatch } from '@/domain/rulesets/match/babyfoot';
import type { MatchDraft, PingPongMatch, Score } from '@/domain/rulesets/match/match';
import { leaderOf, pingPongLeaderOf, pingPongStateOf, setsPlayedOf } from '@/domain/rulesets/match/match';

/** A match to save: at its end, or closed ahead of it at the score it has. */
export interface MatchClosing {
  readonly ids: readonly ParticipantId[];
  /** What the round records of the match: its goals at baby-foot, its sets at ping-pong. */
  readonly record: readonly Score[];
  /** Who won at the match's end, none while it goes on. */
  readonly winnerId: ParticipantId | undefined;
  /** Who is ahead now, none when the sides are level. */
  readonly leaderId: ParticipantId | undefined;
}

/** The baby-foot match the draft holds, as saving it now would close it; none before its first event. */
export function babyfootClosing(
  { events, length }: BabyfootDraft,
  { ids, rules }: { readonly ids: readonly ParticipantId[]; readonly rules: BabyfootRules }
): MatchClosing | undefined {
  if (events.length === 0) return undefined;
  const { score, winnerId } = babyfootMatch(events, ids, length, rules);

  return { ids, record: [score], winnerId, leaderId: leaderOf(score, ids) };
}

/** The ping-pong match `draft` holds, as saving it now would close it; none before its first point. */
export function pingPongClosing(draft: MatchDraft, ids: PingPongMatch['ids']): MatchClosing | undefined {
  if (draft.points.length === 0) return undefined;
  const state = pingPongStateOf(draft, ids);

  return { ids, record: setsPlayedOf(state, ids), winnerId: state.winnerId, leaderId: pingPongLeaderOf(state, ids) };
}
