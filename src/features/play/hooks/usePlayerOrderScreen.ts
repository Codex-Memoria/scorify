import { useState } from 'react';
import { useRouter } from 'expo-router';
import { traitsOf } from '@/domain/game/calculators';
import { canAddSeat, canRemoveSeat, isSeated } from '@/domain/game/seats';
import type { GameId } from '@/domain/game/ids';
import type { Participant, Player } from '@/domain/game/types';
import { useAction } from '@/hooks/useAction';
import type { MissingGameState } from '@/features/play/utils/missingGameState';
import { useMoveParticipant } from '@/hooks/useMoveParticipant';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { usePlayers } from '@/store/selectors';
import { useDialogs } from '@/ui/feedback/useDialogs';

/** Who can still join the running game: the registered players not seated, and a guest by name. */
export interface JoinModel {
  readonly players: readonly Player[];
  readonly addPlayer: (player: Player) => void;
  readonly guestName: string;
  readonly setGuestName: (text: string) => void;
  /** False while the typed name is blank. */
  readonly canAddGuest: boolean;
  /** Seats the guest typed; nothing while the name is blank. */
  readonly addGuest: () => void;
}

/** The game's seats in playing order, and how to move one, take one out, add one or leave. */
export interface PlayerOrderScreenModel {
  readonly kind: 'ready';
  readonly seats: readonly Participant[];
  /** Moves the seat at `index` one place up (-1) or down (1). */
  readonly move: (index: number, direction: -1 | 1) => void;
  /** Asks, then takes a seat out of the game; undefined while the table cannot lose a seat. */
  readonly remove: ((seat: Participant) => void) | undefined;
  /** Who can join; undefined while the table cannot take another seat. */
  readonly join: JoinModel | undefined;
  /** Leaves the order for the starter draw, which closes back to the game; undefined for a game that offers none. */
  readonly openWhoStarts: (() => void) | undefined;
  readonly close: () => void;
}

/** The playing order screen: its game's seats, or the game gone and closing the sheet. */
export type PlayerOrderScreenState = MissingGameState | PlayerOrderScreenModel;

/** The seats of the route's game, their reordering, removal and the players joining, applied at once (decision 0007). */
export function usePlayerOrderScreen(): PlayerOrderScreenState {
  const tr = useT();
  const router = useRouter();
  const dialogs = useDialogs();
  const name = useParticipantName();
  const { games } = useServices();
  const { game } = useRouteGame();
  const registered = usePlayers();
  const move = useMoveParticipant(game);
  const [guestName, setGuestName] = useState('');
  const [removeSeat] = useAction(async (gameId: GameId, seat: Participant) => {
    if (!(await dialogs.confirm(tr.order.removeTitle(name(seat)), tr.order.removeBody, tr.order.removeConfirm))) return;
    await games.removeSeat(gameId, seat.id);
  });
  const [addPlayer] = useAction((gameId: GameId, player: Player) => games.addSeat(gameId, { playerId: player.id }));
  // The typed name goes once the guest sits, so a refused name (already taken) can be corrected.
  const [addGuest] = useAction(async (gameId: GameId, typed: string) => {
    await games.addSeat(gameId, { guestName: typed });
    setGuestName('');
  });
  const close = (): void => router.back();
  if (!game) return { kind: 'missing', close };
  const canAddGuest = guestName.trim() !== '';
  const join: JoinModel = {
    players: registered.filter((p) => !isSeated(game, p.id)),
    addPlayer: (player) => addPlayer(game.id, player),
    guestName,
    setGuestName,
    canAddGuest,
    // The keyboard's submit reaches this with a blank name too, so the guard stays here.
    addGuest: () => {
      if (canAddGuest) addGuest(game.id, guestName);
    },
  };
  return {
    kind: 'ready',
    seats: game.participants,
    move,
    remove: canRemoveSeat(game) ? (seat) => removeSeat(game.id, seat) : undefined,
    join: canAddSeat(game) ? join : undefined,
    openWhoStarts: traitsOf(game.rulesSnapshot).startDraw
      ? () => router.replace({ pathname: '/game/[id]/who-starts', params: { id: game.id } })
      : undefined,
    close,
  };
}
