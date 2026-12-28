import type { RoundDraft } from '@/domain/game/roundDraft';
import type { Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';

interface NoteInput {
  readonly rules: Rules;
  readonly draft: RoundDraft;
  readonly dealerMember: string | undefined;
}

/** What every dictionary puts before each part of the note's suffix: the dealer, what is left, the deduced score, the gap. */
const NOTE_PART_SEPARATOR = ' · ';

/** What the note says after its guidance on the scores: the dealer, what is left of the round total, the deduced score, the gap. */
export function noteSuffixOf(tr: Dict, { rules, draft, dealerMember }: Readonly<NoteInput>): string {
  const roundTotal = rules.roundTotal;
  return [
    dealerMember ? tr.round.dealer(dealerMember) : '',
    draft.remaining !== undefined ? tr.round.remaining(tr.format.score(draft.remaining)) : '',
    draft.auto ? tr.round.deduced : '',
    draft.gap && roundTotal !== undefined ? tr.round.gap(tr.format.score(roundTotal + draft.gap), tr.format.score(roundTotal)) : '',
  ].join('');
}

/** The suffix on its own line, without the separator that joined it to the guidance: « Ana distribue · reste 40 à répartir ». */
export function suffixLine(suffix: string): string {
  return suffix.startsWith(NOTE_PART_SEPARATOR) ? suffix.slice(NOTE_PART_SEPARATOR.length) : suffix;
}
