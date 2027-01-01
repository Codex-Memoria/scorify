import { useRef } from 'react';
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
  /** Puts back the `text` a cancelled key changed, and the seat among those not entered by hand if that key was its first. */
  readonly takeBackScore: (participantId: ParticipantId, text: string) => void;
}

interface ScoreChange {
  readonly from: TypedState;
  readonly to: TypedState;
}

/**
 * The typed text per seat, a correction starting from the saved scores, and the seats typed or
 * stepped by hand. They start from the scores kept for this round and are kept again at every change.
 */
export function useTypedScores(game: Game | undefined, editIndex: number | undefined, roundDrafts: RoundDraftsService): TypedScores {
  const { drawn, latest, set } = useLatestState<TypedState>(() =>
    game ? startingScores(game, editIndex, roundDrafts) : { texts: {}, entered: new Set() }
  );
  const lastChange = useRef<ScoreChange>(undefined);
  const keep = (next: TypedState): void => {
    set(next);
    if (game) roundDrafts.save(game.id, { ...draftKeyOf(game, editIndex), values: next.texts, entered: [...next.entered] });
  };
  const setScore = (participantId: ParticipantId, text: string): void => {
    const from = latest();
    const to = { texts: { ...from.texts, [participantId]: text }, entered: new Set(from.entered).add(participantId) };
    lastChange.current = { from, to };
    keep(to);
  };

  return {
    ...drawn,
    latest,
    setScore,
    takeBackScore: (participantId, text) => {
      const change = lastChange.current;
      if (change?.to === latest()) keep(change.from);
      // Another seat's score has changed since, which must stay.
      else setScore(participantId, text);
    },
  };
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
