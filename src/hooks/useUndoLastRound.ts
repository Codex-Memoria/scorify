import type { GameId } from '@/domain/game/ids';
import { useAction } from '@/hooks/useAction';
import { useServices } from '@/hooks/useServices';
import type { ConfirmLook } from '@/ui/feedback/useDialogs';
import { useDialogs } from '@/ui/feedback/useDialogs';
import type { UndoQuestionText } from '@/utils/undoQuestion';

/** What the confirmation asks before the last round goes, and how it looks. */
export interface UndoQuestion extends UndoQuestionText {
  /** Red by default, the round's scores being lost; a caller that takes the round back into an entry keeps nothing lost. */
  readonly look?: ConfirmLook;
}

/**
 * Undoes the game's last round once `question` is confirmed, guarded against a double tap; `onUndone`
 * runs once the round is gone, as a sheet taking it back to correct.
 */
export function useUndoLastRound(gameId: GameId | undefined, question: UndoQuestion, onUndone?: () => void): () => void {
  const dialogs = useDialogs();
  const { games } = useServices();
  const [undo] = useAction(async () => {
    if (!gameId || !(await dialogs.confirm(question.title, question.body, question.confirm, question.look))) return;
    await games.undoLastRound(gameId);
    onUndone?.();
  });
  return undo;
}
