import { latestHighlight } from '@/domain/awards/roundHighlights';
import { isTeam } from '@/domain/game/teams';
import type { NameOf } from '@/domain/game/participants';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import type { PodiumEntry } from '@/features/play/utils/podiumPlaces';
import { roundHighlightText } from '@/features/play/utils/roundHighlightText';
import { roundWordingOf } from '@/utils/roundWording';

/** What the live podium says above its steps. */
export interface PodiumHeadline {
  /** « Après le tour 6 »: the round the podium stands after, numbered as on the sheet. */
  readonly after: string;
  /** What that round did, as the round banner says it, or who leads when nothing stood out. */
  readonly title: string;
  /** « +148 ce tour · 240 pts d'avance »: a sole leader's last round and lead; none when the lead is shared. */
  readonly summary: string | undefined;
}

/** The headline, and the error of a sentence that could not be told, for the caller to log. */
export interface PodiumHeadlineResult {
  /** None before the first round. */
  readonly headline: PodiumHeadline | undefined;
  readonly error: Error | undefined;
}

/** The live podium's headline for `game`, ranked into `entries`; a highlight that cannot be told gives way to who leads. */
export function podiumHeadline(tr: Dict, game: Readonly<Game>, entries: readonly PodiumEntry[], name: NameOf): PodiumHeadlineResult {
  const last = game.rounds.at(-1);
  const [leader, second] = entries;
  if (!last || !leader) return { headline: undefined, error: undefined };
  const sole = second?.row.rank !== 1;
  const highlight = latestHighlight(game);
  const sentence = highlight && roundHighlightText({ tr, game, round: game.rounds.length - 1, highlight, name });
  const leadText = isTeam(leader.row.participant) ? tr.game.leadsTeam : tr.game.leads;
  const leads = sole ? leadText(name(leader.row.participant)) : tr.game.sharedLead;
  const words = roundWordingOf(tr, game.rulesSnapshot);
  const summary = sole ? [words.gain(tr.format.delta(leader.row.lastRound ?? 0)), leader.gap].filter(Boolean).join(' · ') : undefined;
  return {
    headline: { after: words.after(last.index), title: sentence?.ok ? sentence.text : leads, summary },
    error: sentence && !sentence.ok ? sentence.error : undefined,
  };
}
