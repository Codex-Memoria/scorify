import type { RoundHighlight, RoundHighlightId } from '@/domain/awards/roundHighlights';
import { highlightVariant } from '@/domain/awards/roundHighlights';
import type { GameId } from '@/domain/game/ids';
import { isTeam } from '@/domain/game/teams';
import type { NameOf } from '@/domain/game/participants';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';

/** A highlight's sentence, or the error of a seat missing from the game or of a highlight without wording. */
export type HighlightText = { readonly ok: true; readonly text: string } | { readonly ok: false; readonly error: Error };

/** A highlight of the end screen's timeline, as its row shows it. */
export interface TimelineEntry {
  readonly id: RoundHighlightId;
  /** 0-based position in `game.rounds`. */
  readonly round: number;
  readonly text: string;
}

/** What the sentence of a highlight of `round` needs: the dictionary, the game and the way a seat is named. */
export interface RoundHighlightTextInput {
  readonly tr: Dict;
  readonly game: Readonly<Pick<Game, 'id' | 'participants'>>;
  /** 0-based position in `game.rounds`. */
  readonly round: number;
  readonly highlight: RoundHighlight;
  readonly name: NameOf;
}

/** What the timeline of a game's highlights needs: the sentence's inputs, with each highlight carrying its round. */
export type TimelineEntriesInput = Pick<RoundHighlightTextInput, 'tr' | 'game' | 'name'> & {
  readonly highlights: readonly (RoundHighlight & { round: number })[];
};

/** One wording of a highlight: the seat's name and the highlight's value in, the sentence out. */
type HighlightWording = (name: string, value: number) => string;

interface WordingInput {
  readonly variants: readonly HighlightWording[];
  readonly gameId: GameId;
  readonly round: number;
  readonly id: RoundHighlightId;
  readonly seatName: string;
  readonly value: number;
}

/**
 * The sentence of a highlight, in the variant {@link highlightVariant} picks, naming its seat if it
 * has one. A seat missing from the game, or a highlight without wording, is a bug: it comes back as
 * an error for the caller to log, so a decorative sentence never takes the screen down.
 */
export function roundHighlightText({ tr, game, round, highlight, name }: Readonly<RoundHighlightTextInput>): HighlightText {
  if (highlight.id === 'allTied') {
    return wording({ variants: tr.roundHighlights.allTied, gameId: game.id, round, id: highlight.id, seatName: '', value: 0 });
  }
  const participant = game.participants.find((p) => p.id === highlight.participantId);
  if (!participant) {
    return { ok: false, error: new Error(`Round highlight ${highlight.id} names seat ${highlight.participantId}, absent from game ${game.id}`) };
  }
  // A team's name takes no verb: its highlights are worded apart.
  const variants = isTeam(participant) ? tr.roundHighlightsTeam[highlight.id] : tr.roundHighlights[highlight.id];
  return wording({ variants, gameId: game.id, round, id: highlight.id, seatName: name(participant), value: highlight.value ?? 0 });
}

/** The variant of `variants` that {@link highlightVariant} picks, said for `seatName`; an empty list is an error. */
function wording({ variants, gameId, round, id, seatName, value }: Readonly<WordingInput>): HighlightText {
  const text = variants[highlightVariant({ gameId, round, id, variants: variants.length })];
  if (!text) return { ok: false, error: new Error(`Round highlight ${id} has no wording in the dictionary`) };
  return { ok: true, text: text(seatName, value) };
}

/** Each highlight told as a timeline entry; one whose sentence failed is left out, and its error returned for the caller to log. */
export function timelineEntries({ tr, game, highlights, name }: Readonly<TimelineEntriesInput>): { entries: TimelineEntry[]; failures: Error[] } {
  const entries: TimelineEntry[] = [];
  const failures: Error[] = [];
  for (const highlight of highlights) {
    const sentence = roundHighlightText({ tr, game, round: highlight.round, highlight, name });
    if (sentence.ok) entries.push({ id: highlight.id, round: highlight.round, text: sentence.text });
    else failures.push(sentence.error);
  }
  return { entries, failures };
}
