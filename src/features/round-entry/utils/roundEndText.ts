import type { Dict } from '@/i18n';
import { formatList } from '@/lib/format';
import type { RoundEnd, RoundOutcome } from '@/features/round-entry/utils/roundEnd';
import type { FinalRoundNotice } from '@/utils/finalRoundNotice';
import { finalRoundSentence } from '@/utils/finalRoundNotice';
import { roundWordingOf } from '@/utils/roundWording';

/** A piece of the warning: plain text, or a score the banner sets apart. */
export type EndPart = string | { readonly score: number };

/** Stands for a score in a sentence, to split it there. */
const SCORE_MARK = '\u0001';

/** The warning that validating ends the game, in the order it is read: the banner sets its scores apart, screen readers get them as text. */
export function endParts(tr: Dict, end: RoundEnd): readonly EndPart[] {
  const { outcome } = end;
  const words = roundWordingOf(tr, end);
  const lead: readonly EndPart[] = end.reason === 'last' ? [words.lastRoundLead] : targetParts(tr, end);
  if (!outcome) return end.reason === 'last' ? [words.lastRound] : [...lead, end.immediate ? tr.round.endsNow : tr.round.endsOnValidate];
  return [...lead, outcome.team ? tr.round.endsSepTeam : tr.round.endsSep, ...verdictParts(tr, outcome), '.'];
}

/** Who reaches the target: a team's name takes no verb, a person's does. */
function targetParts(tr: Dict, { who, target, team }: Readonly<Extract<RoundEnd, { reason: 'target' }>>): readonly EndPart[] {
  if (!team) return [`${crossingText(tr, who)} `, { score: target }];
  return partsAroundScore(tr, target, (score) => tr.round.reachedTeam(formatList([...who], tr.round.and), score));
}

/** Who crosses the target, with the verb agreeing with them. */
function crossingText(tr: Dict, who: readonly string[]): string {
  return `${formatList([...who], tr.round.and)} ${who.length > 1 ? tr.round.crossesMany : tr.round.crossesOne}`;
}

/** `sentence` split around `score` for the banner to set it apart; a sentence that does not hold the score once is said whole, its score unmarked. */
function partsAroundScore(tr: Dict, score: number, sentence: (score: string) => string): readonly EndPart[] {
  const [before, after, ...extra] = sentence(SCORE_MARK).split(SCORE_MARK);
  if (before === undefined || after === undefined || extra.length > 0) return [sentence(tr.format.score(score))];
  return [before, { score }, after];
}

/** The last turn the round gives, in the order it is read: the banner sets the target apart, screen readers get it as text. */
export function finalRoundParts(tr: Dict, notice: Readonly<FinalRoundNotice>): readonly EndPart[] {
  return partsAroundScore(tr, notice.target, (score) => finalRoundSentence(tr, notice, score));
}

/** Who wins: a sole winner with their total, or the seats tied at the top together. */
function verdictParts(tr: Dict, { names, total, team }: Readonly<RoundOutcome>): readonly EndPart[] {
  const [sole] = names;
  if (names.length > 1 || sole === undefined) return [tr.round.winTogether(formatList([...names], tr.round.and))];
  const wins = team ? tr.finalScore.winsTeam : tr.finalScore.wins;
  return partsAroundScore(tr, total, (score) => wins(sole, score));
}

/** The parts of a sentence as plain text, their scores formatted. */
function textOf(tr: Dict, parts: readonly EndPart[]): string {
  return parts.map((part) => (typeof part === 'string' ? part : tr.format.score(part.score))).join('');
}

/** The warning as one sentence for screen readers. */
export function roundEndText(tr: Dict, end: RoundEnd): string {
  return textOf(tr, endParts(tr, end));
}

/** The last turn as one sentence for screen readers. */
export function finalRoundText(tr: Dict, notice: Readonly<FinalRoundNotice>): string {
  return textOf(tr, finalRoundParts(tr, notice));
}

/** What the confirmation to end the game says: the verdict alone, « Camille gagne avec 6 200. », nothing while the winner is unknown. */
export function roundConfirmText(tr: Dict, { outcome }: Readonly<RoundEnd>): string {
  return outcome ? textOf(tr, [...verdictParts(tr, outcome), '.']) : '';
}

/** What the banner announces: without the winner and total, which change at each digit typed. */
export function roundEndAnnouncement(tr: Dict, end: RoundEnd): string {
  return roundEndText(tr, { ...end, outcome: undefined });
}
