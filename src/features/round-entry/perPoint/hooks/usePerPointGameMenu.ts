import { useState } from 'react';
import { useRouter } from 'expo-router';
import type { GameMenuItem } from '@/components/GameMenu';
import type { GameId } from '@/domain/game/ids';
import { useAction } from '@/hooks/useAction';
import { useConfirmedDelete } from '@/hooks/useConfirmedDelete';
import { useT } from '@/i18n';

/** The options menu of the point counter, which is the game's own screen, and its way home. */
export interface PerPointGameMenu {
  readonly isOpen: boolean;
  readonly toggle: () => void;
  readonly close: () => void;
  readonly items: readonly GameMenuItem[];
  readonly goHome: () => void;
}

/** The menu's entries: the seat order, the rules, and deleting the game after asking; the points are rounds of the game, so leaving the counter loses none. */
export function usePerPointGameMenu(id: GameId): PerPointGameMenu {
  const tr = useT();
  const router = useRouter();
  const confirmDelete = useConfirmedDelete(id);
  const [removeGame] = useAction(() => confirmDelete(tr.game.deleteBody));
  const [isOpen, setOpen] = useState(false);
  return {
    isOpen,
    toggle: () => setOpen((open) => !open),
    close: () => setOpen(false),
    items: [
      { key: 'order', label: tr.game.order, onPress: () => router.push({ pathname: '/game/[id]/order', params: { id } }), danger: false },
      {
        key: 'rules',
        label: tr.gameRules.title,
        onPress: () => router.push({ pathname: '/game/[id]/rules', params: { id } }),
        danger: false,
      },
      { key: 'delete', label: tr.game.deleteGame, onPress: removeGame, danger: true },
    ],
    goHome: () => router.replace('/'),
  };
}
