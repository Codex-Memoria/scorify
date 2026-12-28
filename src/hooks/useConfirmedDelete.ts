import { useRouter } from 'expo-router';
import type { GameId } from '@/domain/game/ids';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { useDialogs } from '@/ui/feedback/useDialogs';

/** Asks `body` before deleting the game, then deletes it and goes home; a refusal leaves it as it is. */
export function useConfirmedDelete(id: GameId): (body: string) => Promise<void> {
  const tr = useT();
  const dialogs = useDialogs();
  const router = useRouter();
  const { games } = useServices();
  return async (body) => {
    if (!(await dialogs.confirm(tr.game.deleteTitle, body, tr.common.delete))) return;
    await games.delete(id);
    router.replace('/');
  };
}
