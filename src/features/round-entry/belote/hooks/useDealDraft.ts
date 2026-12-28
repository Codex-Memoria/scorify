import type { BonusAction } from '@/features/round-entry/belote/utils/bonusReducer';
import { bonusReducer } from '@/features/round-entry/belote/utils/bonusReducer';
import type { DealDraft } from '@/features/round-entry/belote/utils/dealDraft';
import { useLatestState } from '@/hooks/useLatestState';

type DealPatch = Readonly<Partial<Omit<DealDraft, 'bonuses'>>>;

/** The deal a Belote or Coinche sheet holds, and the changes its controls make to it. */
export interface DealDraftControls {
  readonly draft: DealDraft;
  /** The draft after the last change, for a press that comes before it is drawn. */
  readonly latest: () => DealDraft;
  /**
   * Sets the split, the capot, the taker or the bid, as given or worked out from the draft at the moment of the press;
   * the bonuses change through `dispatch`.
   */
  readonly set: (patch: DealPatch | ((draft: DealDraft) => DealPatch)) => void;
  readonly dispatch: (action: BonusAction) => void;
}

/**
 * The draft of the deal a sheet enters, from `initial` at the sheet's first draw; a sheet that corrects a round
 * starts from the deal that round keeps.
 */
export function useDealDraft(initial: () => DealDraft): DealDraftControls {
  const { drawn: draft, latest, set } = useLatestState(initial);

  return {
    draft,
    latest,
    set: (patch) => set({ ...latest(), ...(typeof patch === 'function' ? patch(latest()) : patch) }),
    dispatch: (action) => set({ ...latest(), bonuses: bonusReducer(latest().bonuses, action) }),
  };
}
