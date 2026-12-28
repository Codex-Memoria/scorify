import type { GameId } from '@/domain/game/ids';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { useDialogs } from '@/ui/feedback/useDialogs';

/**
 * Asks before ending the game with the ranking it has, then ends it; a refusal leaves it running.
 * @param losses - what ending now leaves out of the ranking, said in place of the usual question's body.
 * @returns the question to ask, which resolves true once the game is over.
 */
export function useConfirmedFinish(id: GameId, losses?: string): () => Promise<boolean> {
  const tr = useT();
  const dialogs = useDialogs();
  const { device, games } = useServices();
  return async () => {
    // Ending keeps the scores, so the button is filled, not red (decision 0013), unless it leaves some out.
    const look = losses === undefined ? { destructive: false } : { cancelText: tr.common.back };
    if (!(await dialogs.confirm(tr.game.finishTitle, losses ?? tr.game.finishBody, tr.game.finish, look))) return false;
    await games.finish(id);
    device.haptics.success();

    return true;
  };
}
