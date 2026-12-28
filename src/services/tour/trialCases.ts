import { avatarPlace, newPlayerAvatar } from '@/domain/avatars/avatars';
import { lineUpParticipants } from '@/domain/game/newGame';
import type { PlayerId } from '@/domain/game/ids';
import { toGameId, toPlayerId } from '@/domain/game/ids';
import type { NewSoloSeat, Player } from '@/domain/game/types';
import type { TrialTable } from '@/domain/tour/tourState';
import { trialCast } from '@/domain/tour/trialCast';
import { TRIAL_ROUNDS, TRIAL_RULES, trialScores } from '@/domain/tour/trialGame';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { GamesService } from '@/services/games/createGamesService';
import type { PlayersService } from '@/services/players/createPlayersService';
import type { AppStore } from '@/store/store';
import type { TrialLedgerStore } from './trialLedger';

/** What the trial game is made and unmade with. */
export interface TrialContext {
  readonly store: AppStore;
  readonly ledger: TrialLedgerStore;
  readonly players: Pick<PlayersService, 'save' | 'delete'>;
  readonly games: Pick<GamesService, 'start' | 'submitRound' | 'delete'>;
  readonly errors: Pick<ErrorsService, 'record'>;
  readonly newId: () => string;
}

/**
 * Makes the trial game: the user's player, two registered players and a guest at its table, two rounds played. What it
 * creates is noted in the ledger first, so a failure or a kill halfway leaves nothing that the ledger does not name.
 * @throws Error when a trial left behind cannot be deleted, or a record cannot be written.
 */
export async function startTrial(context: TrialContext, ownPlayerId: PlayerId, gameName: string): Promise<TrialTable> {
  const { store, ledger, games, newId } = context;
  await purgeTrial(context);
  // Overwriting that ledger would forget records it names.
  if (ledger.read()) throw new Error('A trial game left behind is still there');
  const own = store.getState().players.find((player) => player.id === ownPlayerId);
  if (!own) throw new Error(`Player ${ownPlayerId} is not registered`);
  const cast = trialCast(store.getState().players.map((player) => player.name));
  const gameId = toGameId(newId());
  const [firstId, secondId] = [toPlayerId(newId()), toPlayerId(newId())];
  ledger.write({ gameId, playerIds: [firstId, secondId] });
  const first = await saveFriend(context, firstId, cast.first);
  const second = await saveFriend(context, secondId, cast.second);
  const registered = [own, first, second].map((player): NewSoloSeat => ({ playerId: player.id, color: avatarPlace(player.avatar) }));
  const participants = lineUpParticipants([...registered, { guestName: cast.guest, color: 0 }], {
    rules: TRIAL_RULES,
    assignment: [],
    teamNames: [],
  });
  const game = await games.start({ id: gameId, templateId: null, name: gameName, rules: TRIAL_RULES, participants });
  const seats = game.participants.map((seat) => seat.id);
  for (const round of TRIAL_ROUNDS) await games.submitRound(gameId, trialScores(seats, round));
  return { gameId, cast };
}

/**
 * Deletes what the ledger names, the game first so no screen shows its seats under fallback names, then the players, and
 * the user's own player too when the ledger says it was not kept. A failure is logged and keeps the ledger for the next try.
 */
export async function purgeTrial(context: TrialContext): Promise<void> {
  const { ledger, players, games, errors } = context;
  try {
    const trial = ledger.read();
    if (trial) {
      await games.delete(trial.gameId);
      for (const id of trial.playerIds) await players.delete(id);
      if (trial.droppedPlayerId) await players.delete(trial.droppedPlayerId);
    }
    ledger.clear();
  } catch (e) {
    errors.record(new Error('Trial game not deleted, kept for the next launch', { cause: e }));
  }
}

/** A registered player of the trial game, in the colour that fewest players wear. */
function saveFriend({ store, players }: TrialContext, id: PlayerId, name: string): Promise<Player> {
  return players.save({ id, name, avatar: newPlayerAvatar(store.getState().players.map((player) => player.avatar)) });
}
