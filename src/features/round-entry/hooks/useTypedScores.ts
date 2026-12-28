import type { ParticipantId } from '@/domain/game/ids';
import { roundSetup } from '@/domain/game/roundDraft';
import type { Game } from '@/domain/game/types';
import { useLatestState } from '@/hooks/useLatestState';
import type { RoundDraftsService } from '@/services/drafts/createRoundDraftsService';

/** The text of each seat's score, and the seats typed or stepped by hand. */
export interface TypedState {
  readonly texts: Readonly<Record<ParticipantId, string>>;
  readonly entered: ReadonlySet<ParticipantId>;
}

/** The round as typed so far, kept at every change. */
export interface TypedScores extends TypedState {
  /** The round as typed at the moment of a press, which can come before the last change is drawn. */
  readonly latest: () => TypedState;
  readonly setScore: (participantId: ParticipantId, text: string) => void;
}

/**
 * The typed text per seat, a correction starting from the saved scores, and the seats typed or
 * stepped by hand. They start from the scores kept for this round and are kept again at every change.
 */
export function useTypedScores(game: Game | undefined, editIndex: number | undefined, roundDrafts: RoundDraftsService): TypedScores {
  const { drawn, latest, set } = useLatestState<TypedState>(() =>
    game ? startingScores(game, editIndex, roundDrafts) : { texts: {}, entered: new Set() }
  );
  const setScore = (participantId: ParticipantId, text: string) => {
    const typed = latest();
    const next = { texts: { ...typed.texts, [participantId]: text }, entered: new Set(typed.entered).add(participantId) };
    set(next);
    if (game) roundDrafts.save(game.id, { ...draftKeyOf(game, editIndex), values: next.texts, entered: [...next.entered] });
  };

  return { ...drawn, latest, setScore };
}

/** The scores kept for the round if there are some, else zeros, or the saved scores of a round being corrected. */
function startingScores(game: Game, editIndex: number | undefined, roundDrafts: RoundDraftsService): TypedState {
  const { roundNumber, editing } = draftKeyOf(game, editIndex);
  const kept = roundDrafts.load(
    game.id,
    game.participants.map((p) => p.id),
    roundNumber,
    editing
  );
  if (kept) return { texts: kept.values, entered: new Set(kept.entered) };
  const edited = game.rounds.find((r) => r.index === editIndex);
  return {
    texts: Object.fromEntries(game.participants.map((p) => [p.id, String(edited?.scores[p.id] ?? 0)])),
    // A corrected round starts with every seat entered, so no saved score is replaced by the one deduced from the round total.
    entered: editing ? new Set(game.participants.map((p) => p.id)) : new Set(),
  };
}

/** The round a kept draft belongs to: its number, and whether it corrects a saved round. */
function draftKeyOf(game: Game, editIndex: number | undefined): { readonly roundNumber: number; readonly editing: boolean } {
  const { roundNumber, isEditing } = roundSetup(game, editIndex);

  return { roundNumber, editing: isEditing };
}
