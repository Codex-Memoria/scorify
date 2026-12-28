import { useState } from 'react';
import { useRouter } from 'expo-router';
import type { AvatarId } from '@/domain/avatars/avatars';
import { avatarOfPlace, avatarPlace, newPlayerAvatar } from '@/domain/avatars/avatars';
import { toPlayerId } from '@/domain/game/ids';
import type { Player } from '@/domain/game/types';
import { useAction } from '@/hooks/useAction';
import { useLatestState } from '@/hooks/useLatestState';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { usePlayer, usePlayers } from '@/store/selectors';
import { useDialogs } from '@/ui/feedback/useDialogs';
import { useRouteParam } from '@/hooks/useRouteParam';

/** The player being edited, their avatar, and the sheet's actions. */
export interface PlayerEditScreenState {
  /** The player as saved, undefined for a new one. */
  readonly existing: Player | undefined;
  readonly name: string;
  readonly changeName: (name: string) => void;
  /** Why the last save failed, until the name changes. */
  readonly error: string | null;
  /** The avatar the player wears, whose palette place is their colour (decision 0011). */
  readonly avatar: AvatarId;
  /** Gives the player the colour of a palette place, with an avatar of that place. */
  readonly chooseColor: (place: number) => void;
  readonly save: () => void;
  /** A save is under way. */
  readonly saving: boolean;
  readonly remove: () => void;
  readonly cancel: () => void;
}

/** The player sheet's draft until it is saved, and its deletion (decision 0007). */
export function usePlayerEditScreen(): PlayerEditScreenState {
  const tr = useT();
  const errorMessage = useErrorMessage();
  const router = useRouter();
  const players = usePlayers();
  const service = useServices().players;
  const existing = useRoutePlayer();

  const name = useLatestState(() => existing?.name ?? '');
  // A new player starts on the colour the fewest players have, so a table spreads over the palette.
  const avatar = useLatestState<AvatarId>(() => existing?.avatar ?? newPlayerAvatar(players.map((p) => p.avatar)));
  const [error, setError] = useState<string | null>(null);

  // Guarded: a double tap (the button, or the keyboard's done key) would close the sheet twice.
  const [save, saving] = useAction(async () => {
    // Worked out before the try: the React Compiler cannot compile a conditional inside one.
    const player = { ...(existing ? { id: existing.id } : {}), name: name.latest(), avatar: avatar.latest() };
    try {
      await service.save(player);
      router.back();
    } catch (e) {
      setError(errorMessage(e, tr.errors.saveFailed));
    }
  });

  const remove = usePlayerRemoval(existing);
  const wornByOthers = new Set(players.filter((p) => p.id !== existing?.id).map((p) => p.avatar));

  return {
    existing,
    name: name.drawn,
    changeName: (next) => {
      name.set(next);
      setError(null);
    },
    error,
    avatar: avatar.drawn,
    chooseColor: (place) => {
      if (place !== avatarPlace(avatar.latest())) avatar.set(avatarOfPlace(place, wornByOthers));
    },
    save,
    saving,
    remove,
    cancel: () => router.back(),
  };
}

/** The player the route names, undefined for a new one. */
function useRoutePlayer(): Player | undefined {
  const rawId = useRouteParam('id');
  return usePlayer(rawId === undefined ? undefined : toPlayerId(rawId));
}

/** Deletes the player once confirmed, then dismisses the sheet and the player's profile under it, down to the players list. */
function usePlayerRemoval(existing: Player | undefined): () => void {
  const tr = useT();
  const dialogs = useDialogs();
  const router = useRouter();
  const { players } = useServices();
  // Guarded: a double tap would ask twice.
  const [remove] = useAction(async () => {
    if (!existing) return;
    if (await dialogs.confirm(tr.players.deleteTitle(existing.name), tr.players.deleteBody, tr.common.delete)) {
      await players.delete(existing.id);
      router.dismissTo('/players');
    }
  });
  return remove;
}
