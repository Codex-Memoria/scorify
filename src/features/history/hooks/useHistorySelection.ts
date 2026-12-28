import { useState } from 'react';
import type { Game } from '@/domain/game/types';
import type { RowSelection, SelectedGames } from '@/features/history/utils/historySelection';
import { rowSelectionOf, selectedGames, toggleSelected } from '@/features/history/utils/historySelection';
import { useAction } from '@/hooks/useAction';
import { useBackPress } from '@/features/history/hooks/useBackPress';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { useDialogs } from '@/ui/feedback/useDialogs';

/** The games in progress being selected to delete, and what the screen does with them. */
export interface HistorySelection {
  /** Whether the history selects games to delete rather than opens them. */
  readonly isSelecting: boolean;
  /** How many of the games in progress shown are selected. */
  readonly count: number;
  /** How the row of a game stands. */
  readonly rowOf: (game: Game) => RowSelection;
  /** Starts selecting with a game in progress, or selects or deselects it. */
  readonly select: (game: Game) => void;
  /** Stops selecting, keeping every game. */
  readonly cancel: () => void;
  /** Deletes the selected games once confirmed, then stops selecting. */
  readonly deleteSelected: () => void;
  /** Whether the selected games are being deleted. */
  readonly isDeleting: boolean;
}

/**
 * The games selected in the history to be deleted: held by id, but counted among the games in progress
 * shown, so a game the filters hide or that is gone is never deleted by mistake.
 */
export function useHistorySelection(running: readonly Game[]): HistorySelection {
  const tr = useT();
  const dialogs = useDialogs();
  const { games } = useServices();
  const [selected, setSelected] = useState<SelectedGames>(undefined);
  const inSelection = selectedGames(selected, running);
  const cancel = () => setSelected(undefined);
  useBackPress(selected !== undefined, cancel);
  const [deleteSelected, isDeleting] = useAction(async () => {
    const { length } = inSelection;
    if (!(await dialogs.confirm(tr.history.deleteTitle(length), tr.history.deleteBody(length), tr.common.delete))) return;
    await games.deleteMany(inSelection.map((game) => game.id));
    cancel();
  });
  return {
    isSelecting: selected !== undefined,
    count: inSelection.length,
    rowOf: (game) => rowSelectionOf(selected, game),
    select: (game) => setSelected((current) => toggleSelected(current, game.id)),
    cancel,
    deleteSelected,
    isDeleting,
  };
}
