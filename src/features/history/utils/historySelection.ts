import type { GameId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';

/** The games selected to be deleted; `undefined` while the history is only browsed, not selecting. */
export type SelectedGames = ReadonlySet<GameId> | undefined;

/** How a row stands: browsed, or while selecting games, selected or not. */
export type RowSelection = 'off' | 'unchecked' | 'checked';

/** Starts selecting with `gameId`, or selects it when already selecting, or deselects it when it was selected. */
export function toggleSelected(selected: SelectedGames, gameId: GameId): SelectedGames {
  const ids = new Set(selected);
  if (!ids.delete(gameId)) ids.add(gameId);
  return ids;
}

/** The games in progress that are selected: a game the filters hide or that is gone no longer counts. */
export function selectedGames<G extends Pick<Game, 'id'>>(selected: SelectedGames, running: readonly G[]): readonly G[] {
  return selected ? running.filter((game) => selected.has(game.id)) : [];
}

/** How the row of a game stands; a finished game is never selected, so its row only reads as inert while selecting. */
export function rowSelectionOf(selected: SelectedGames, { id }: Pick<Game, 'id'>): RowSelection {
  if (!selected) return 'off';
  return selected.has(id) ? 'checked' : 'unchecked';
}
