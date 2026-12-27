import { passDeal as passedDeal } from '@/domain/game/dealer';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import { sameName } from '@/domain/game/playerNames';
import { withRounds } from '@/domain/game/rounds';
import { assertNotSeated, guestSeat, linkGuest, withAddedSeat, withoutSeat, withSeatOrder } from '@/domain/game/seats';
import { avatarOfPlace, avatarPlace } from '@/domain/avatars/avatars';
import { PALETTE_SIZE, wrapToPalette } from '@/domain/game/colors';
import { toParticipantId } from '@/domain/game/ids';
import type { ColorChoice, Member } from '@/domain/game/types';
import type { GameContext } from './gameContext';

/** Changes the playing order (GamesService.reorderParticipants). */
export async function reorderParticipants(
  { requireGame, putGame }: GameContext,
  gameId: GameId,
  participantIds: readonly ParticipantId[]
): Promise<void> {
  await putGame(withSeatOrder(requireGame(gameId), participantIds));
}

/** Seats a registered player or a guest last (GamesService.addSeat). */
export async function addSeat({ requireGame, putGame, store, newId }: GameContext, gameId: GameId, member: Member): Promise<void> {
  const game = requireGame(gameId);
  const player = member.playerId === undefined ? undefined : store.getState().players.find((p) => p.id === member.playerId);
  if (member.playerId !== undefined && !player) throw new Error(`Player ${member.playerId} is not registered`);
  // A guest has no avatar: the seat takes the first free colour.
  const color = player ? avatarPlace(player.avatar) : 0;
  const seated = member.guestName === undefined ? member : { guestName: member.guestName.trim() };
  await putGame(withAddedSeat(game, { member: seated, id: toParticipantId(newId()), color }));
}

/** Takes a seat out, its points with it, which ends the game when the last turn was only theirs to play (GamesService.removeSeat). */
export async function removeSeat({ requireGame, putGame, nowMs }: GameContext, gameId: GameId, participantId: ParticipantId): Promise<void> {
  const game = withoutSeat(requireGame(gameId), participantId);
  await putGame(withRounds(game, game.rounds, nowMs()));
}

/** Hands the deal on to the next seat (GamesService.passDeal). */
export async function passDeal({ requireGame, putGame }: GameContext, gameId: GameId): Promise<void> {
  const game = requireGame(gameId);
  await putGame({ ...game, ...passedDeal(game) });
}

/** Turns a guest into a registered player, an existing one of the same name if any (GamesService.registerGuest). */
export async function registerGuest(
  { requireGame, putGame, store, players }: GameContext,
  gameId: GameId,
  participantId: ParticipantId,
  color: ColorChoice | undefined
): Promise<void> {
  const game = requireGame(gameId);
  const { seat, guestName } = guestSeat(game, participantId);
  const registered = store.getState().players;
  const existing = registered.find((p) => sameName(p.name, guestName));
  if (existing) assertNotSeated(game, existing.id);
  const worn = new Set(registered.map((p) => p.avatar));
  // Two writes, not one transaction: a game write that fails leaves the player saved, and a retry finds them by name.
  const player = existing ?? (await players.save({ name: guestName, avatar: avatarOfPlace(wrapToPalette(color ?? seat.color, PALETTE_SIZE), worn) }));
  await putGame({ ...game, participants: linkGuest(game.participants, participantId, player.id) });
}
