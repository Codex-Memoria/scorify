import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { BabyfootDraft } from '@/domain/rulesets/match/babyfoot';
import type { MatchDraft } from '@/domain/rulesets/match/match';
import { useLatestState } from '@/hooks/useLatestState';
import { useServices } from '@/hooks/useServices';
import type { MatchDraftsService } from '@/services/drafts/createMatchDraftsService';

/** The draft of the match being counted, with how to change it and forget it. */
interface DraftState<D> {
  readonly draft: D;
  /** The draft after the last change, for a press that comes before it is drawn. */
  readonly latest: () => D;
  /** Changes the draft from what it holds at the moment of the press, which can come before the last one is drawn. */
  readonly change: (next: (draft: D) => D) => void;
  readonly clear: () => void;
}

/** Keeps the draft: loaded from storage on first render, saved on every `change`, forgotten by `clear` once the match is saved. */
function useStoredDraft<D extends MatchDraft | BabyfootDraft>(
  gameId: GameId,
  load: (drafts: MatchDraftsService) => D | undefined,
  fresh: D
): DraftState<D> {
  const { matchDrafts } = useServices();
  const { drawn, latest, set } = useLatestState<D>(() => load(matchDrafts) ?? fresh);
  const change = (next: (draft: D) => D): void => {
    const draft = next(latest());
    set(draft);
    matchDrafts.save(gameId, draft);
  };

  return { draft: drawn, latest, change, clear: () => matchDrafts.clear(gameId) };
}

/** The ping-pong match draft; `defaultLength`, in sets, is the length of a match with no stored draft. */
export function useMatchDraft(gameId: GameId, ids: readonly ParticipantId[], defaultLength: number): DraftState<MatchDraft> {
  return useStoredDraft(gameId, (drafts) => drafts.load(gameId, ids), { points: [], length: defaultLength });
}

/** The baby-foot match draft; `defaultLength`, in goals, is the length of a match with no stored draft. */
export function useBabyfootDraft(gameId: GameId, ids: readonly ParticipantId[], defaultLength: number): DraftState<BabyfootDraft> {
  return useStoredDraft(gameId, (drafts) => drafts.loadBabyfoot(gameId, ids), { events: [], length: defaultLength });
}
