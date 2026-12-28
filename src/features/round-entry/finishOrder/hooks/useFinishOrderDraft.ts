import type { Game } from '@/domain/game/types';
import type { FinishOrder } from '@/domain/rulesets/finishOrder/finishOrder';
import { finishOrderOf } from '@/domain/rulesets/finishOrder/finishOrder';
import { useLatestState } from '@/hooks/useLatestState';
import { useServices } from '@/hooks/useServices';
import type { FinishOrderDraftsService } from '@/services/drafts/createFinishOrderDraftsService';

/** The seats placed so far, and changing them. */
export interface FinishOrderDraft {
  readonly order: FinishOrder;
  /** The order at the moment of a press, which can come before the last seat placed is drawn. */
  readonly latest: () => FinishOrder;
  /** Changes the order from the latest one, and returns it. */
  readonly change: (next: (order: FinishOrder) => FinishOrder) => FinishOrder;
  /** Forgets the kept order, once the game is saved with it. */
  readonly clear: () => void;
}

/** The order being placed, kept in storage at every change so that closing the sheet loses nothing; a correction of `editIndex` keeps nothing. */
export function useFinishOrderDraft(game: Game | undefined, editIndex: number | undefined): FinishOrderDraft {
  const { finishOrderDrafts } = useServices();
  const { drawn, latest, set } = useLatestState<FinishOrder>(() => (game ? startingOrder(game, editIndex, finishOrderDrafts) : []));
  // Only the order of a game still being placed is kept.
  const isKept = game !== undefined && editIndex === undefined;
  const keep = (order: FinishOrder): void => {
    if (!isKept) return;
    if (order.length === 0) finishOrderDrafts.clear(game.id);
    else finishOrderDrafts.save(game.id, order);
  };
  const change = (next: (order: FinishOrder) => FinishOrder): FinishOrder => {
    const order = next(latest());
    set(order);
    keep(order);

    return order;
  };
  const clear = (): void => {
    if (isKept) finishOrderDrafts.clear(game.id);
  };

  return { order: drawn, latest, change, clear };
}

/** The saved round's order when correcting it, else the order kept for the game, else nobody placed. */
function startingOrder(game: Game, editIndex: number | undefined, drafts: FinishOrderDraftsService): FinishOrder {
  const ids = game.participants.map((p) => p.id);
  if (editIndex === undefined) return drafts.load(game.id, ids) ?? [];
  const saved = game.rounds.find((r) => r.index === editIndex);
  return saved ? finishOrderOf(ids, saved.scores) : [];
}
