import type { CatalogGame } from '@/catalog/types';
import type { RoundRecord } from '@/domain/game/rounds';
import type { GameId, ParticipantId, TemplateId } from '@/domain/game/ids';
import type { ColorChoice, DealRecord, SheetEntries, Game, GameRound, Member, NewSeat, Rules } from '@/domain/game/types';
import type { Locale } from '@/lib/format';
import { createQueue } from '@/lib/queue';
import type { AppDatabase, GameDrafts } from '@/services/ports';
import type { PlayersService } from '@/services/players/createPlayersService';
import type { UsageReporter } from '@/services/telemetry/createUsageReporter';
import type { TemplatesService } from '@/services/templates/createTemplatesService';
import type { AppStore } from '@/store/store';
import { createGameContext } from './gameContext';
import { changeRules } from './rulesCases';
import { deleteGame, deleteGames, finish, rematch, resume, start } from './lifecycleCases';
import { deleteRound, replaceDeal, restoreRound, submitDeal, submitRound, submitSheet, undoLastRound } from './roundCases';
import { addSeat, passDeal, registerGuest, removeSeat, reorderParticipants } from './seatCases';

/**
 * How a round is saved: in place of round `replaceIndex`, or appended with what its calculator records.
 * Not the deal of a Belote round: its scores are those the deal gives, so they are not given apart from it.
 */
export type RoundOptions = { readonly replaceIndex?: number } & Readonly<Omit<RoundRecord, 'deal'>>;

/** A game to start: its rules are copied, and each seat gets its id. */
export interface NewGame {
  /** The game's own id, for a caller that has to note it before the game exists; the service draws one when it is unset. */
  readonly id?: GameId;
  readonly templateId: TemplateId | null;
  readonly name: string;
  readonly rules: Rules;
  readonly participants: readonly NewSeat[];
}

/** A rematch to start: its table and rules, those of the game played again unless changed, and the language that names a template brought back. */
export interface Rematch extends Pick<NewGame, 'rules' | 'participants'> {
  readonly locale: Locale;
}

/** Games being played or already played: rounds, seats, dealer and end. */
export interface GamesService {
  /** Starts a game: its rules copied, each seat given its id, the catalogue entry of its template kept, saved before the store shows it. */
  start(input: NewGame): Promise<Game>;
  /**
   * Starts a game of a catalogue game, which becomes the user's own: its template is created here,
   * at the first game, named in `locale`, and the game is linked to it. The template and the game
   * are two writes: a game that fails to save leaves the template, which a retry reuses.
   */
  startFromCatalog(entry: CatalogGame, locale: Locale, input: Readonly<Omit<NewGame, 'id' | 'templateId'>>): Promise<Game>;
  /**
   * Starts the game that game `gameId` was again, under its name. A game whose template was removed gets it back
   * through the catalogue entry it carries, as at its first game (decision 0032).
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  rematch(gameId: GameId, input: Readonly<Rematch>): Promise<Game>;
  /**
   * Appends a round, or replaces round `replaceIndex` (1-based) when set, keeping what it recorded.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  submitRound(gameId: GameId, scores: Readonly<Record<ParticipantId, number>>, options?: Readonly<RoundOptions>): Promise<Game>;
  /**
   * Appends a Belote or Coinche round scored from `deal`, which it keeps, with the points the last round held.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  submitDeal(gameId: GameId, deal: Readonly<DealRecord>): Promise<Game>;
  /**
   * Scores the end-of-game sheet as the next round, or in place of round `replaceIndex` (decision 0042). A sheet that
   * does not fit the game is a bug: it throws.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  submitSheet(gameId: GameId, sheet: SheetEntries, replaceIndex?: number): Promise<Game>;
  /**
   * Replaces the deal of round `index` (1-based): the round is scored again from `deal` with the points the round
   * before it held (decision 0040).
   * @throws DomainError `gameNotFound` when the game is gone; `dealNoDeal`, `dealDiverged`, `dealLitigeTaken` or
   * `dealLitigeNotLast` when the round cannot be replaced by a deal, the game left as it was.
   */
  replaceDeal(gameId: GameId, index: number, deal: Readonly<DealRecord>): Promise<Game>;
  /**
   * Removes the last round without offering it back; a game without rounds has nothing to undo.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  undoLastRound(gameId: GameId): Promise<void>;
  /**
   * Removes round `index` (1-based); later rounds are renumbered. The round is kept for the store's
   * `removedRound` to offer it back, whichever screen the player is on, until `restoreRound`, `forgetRemovedRound`
   * or another round of the game is written (`submitRound`, `undoLastRound`).
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  deleteRound(gameId: GameId, index: number): Promise<void>;
  /**
   * Puts a round deleted a moment ago back at its own index (1-based); the later rounds are renumbered
   * and a game the deletion reopened ends again if the rules say so. It is no longer offered back.
   * An index that leaves a gap is a bug: it throws.
   * @throws DomainError `gameNotFound` when the game is gone; `roundNotRestorable` when a deal played since would
   * no longer hold what it scores with it back, the game left as it was.
   */
  restoreRound(gameId: GameId, round: Readonly<GameRound>): Promise<void>;
  /** Stops offering to put back the round deleted from game `gameId`: the player moved on or left the game. */
  forgetRemovedRound(gameId: GameId): void;
  /**
   * Changes the playing order; the round entry lists participants in this order.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  reorderParticipants(gameId: GameId, participantIds: readonly ParticipantId[]): Promise<void>;
  /**
   * Seats a registered player or a guest last at the table of a running game that is open to
   * changes (`isTableOpen`); a seat added below the round list starts at no points. A game that is
   * not open or already full, or a player who is not registered, is a bug: it throws.
   * @throws DomainError `nameRequired` for a blank guest name, `nameTaken` for a guest named like one at the table or a player seated already.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  addSeat(gameId: GameId, member: Member): Promise<void>;
  /**
   * Takes a seat out of a running game that is open to changes, its points with it; the game ends at once when nobody
   * is left to play its last turn. A seat that is
   * not there, or a game that is not open or already at its fewest players, is a bug: it throws.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  removeSeat(gameId: GameId, participantId: ParticipantId): Promise<void>;
  /**
   * Gives a running game what can still change of `rules` (`rulesOpeningOf`), over at once when they end it (decision 0044).
   * Counted another way before its first round, it loses what was typed for that round. A game whose rules can no longer
   * change, or whose seats do not fit them, is a bug: it throws.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  changeRules(gameId: GameId, rules: Readonly<Rules>): Promise<Game>;
  /**
   * Hands the deal on to the next seat.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  passDeal(gameId: GameId): Promise<void>;
  /**
   * Ends the game now, by hand unless its rules had already ended it.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  finish(gameId: GameId): Promise<void>;
  /**
   * Plays on a game ended by hand: it runs again, its titles dropped until it ends. A game its rules
   * ended, or one still running, is a bug: it throws; such a game reopens when a correction undoes its end.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  resume(gameId: GameId): Promise<void>;
  /**
   * Turns a guest into a registered player, so past and future stats include them; `color` is the guest's colour
   * as shown, which picks a new player's avatar. A guest named like a registered player becomes that player. A seat
   * that is no guest is a bug: it throws.
   * @throws DomainError `nameTaken` when that player already sits in the game.
   * @throws DomainError `gameNotFound` when the game is gone.
   */
  registerGuest(gameId: GameId, participantId: ParticipantId, color?: ColorChoice): Promise<void>;
  /** Deletes a game and the drafts kept for it, which leaves no trace of it (decision 0020 for one never finished). */
  delete(gameId: GameId): Promise<void>;
  /**
   * Deletes the games one after the other, each as `delete` does; those that fail do not stop the rest.
   * @throws Error `N of M games not deleted`, whose cause lists one error per game that failed, with its own cause.
   */
  deleteMany(gameIds: readonly GameId[]): Promise<void>;
}

/** What the games service is built from. */
export interface GamesServiceDeps {
  readonly db: Pick<AppDatabase, 'saveGame' | 'deleteGame'>;
  readonly store: AppStore;
  readonly drafts: GameDrafts;
  readonly players: Pick<PlayersService, 'save'>;
  readonly templates: Pick<TemplatesService, 'ensureCatalogGame'>;
  readonly usage: Pick<UsageReporter, 'reportGame' | 'reportDeletion'>;
  readonly nowMs: () => number;
  readonly newId: () => string;
}

/**
 * Builds the games service; each change is saved before the store shows it. Changes run one at a
 * time: each reads the game from the store, so two sent together would otherwise write over each other.
 */
export function createGamesService(deps: GamesServiceDeps): GamesService {
  const serialized = createQueue();
  const context = createGameContext(deps);
  return {
    start: (game) => serialized(() => start(context, game)),
    startFromCatalog: async (entry, locale, game) => {
      const template = await deps.templates.ensureCatalogGame(entry, locale);
      return serialized(() => start(context, { ...game, templateId: template.id }));
    },
    rematch: (gameId, input) => serialized(() => rematch(context, gameId, input)),
    submitRound: (gameId, scores, options) => serialized(() => submitRound(context, gameId, scores, options)),
    submitDeal: (gameId, deal) => serialized(() => submitDeal(context, gameId, deal)),
    submitSheet: (gameId, sheet, replaceIndex) => serialized(() => submitSheet(context, gameId, sheet, replaceIndex)),
    replaceDeal: (gameId, index, deal) => serialized(() => replaceDeal(context, gameId, index, deal)),
    deleteRound: (gameId, index) => serialized(() => deleteRound(context, gameId, index)),
    restoreRound: (gameId, round) => serialized(() => restoreRound(context, gameId, round)),
    forgetRemovedRound: (gameId) => deps.store.getState().clearRemovedRound(gameId),
    undoLastRound: (gameId) => serialized(() => undoLastRound(context, gameId)),
    reorderParticipants: (gameId, participantIds) => serialized(() => reorderParticipants(context, gameId, participantIds)),
    addSeat: (gameId, member) => serialized(() => addSeat(context, gameId, member)),
    removeSeat: (gameId, participantId) => serialized(() => removeSeat(context, gameId, participantId)),
    changeRules: (gameId, rules) => serialized(() => changeRules(context, gameId, rules)),
    passDeal: (gameId) => serialized(() => passDeal(context, gameId)),
    finish: (gameId) => serialized(() => finish(context, gameId)),
    resume: (gameId) => serialized(() => resume(context, gameId)),
    registerGuest: (gameId, participantId, color) => serialized(() => registerGuest(context, gameId, participantId, color)),
    delete: (gameId) => serialized(() => deleteGame(context, gameId)),
    deleteMany: (gameIds) => serialized(() => deleteGames(context, gameIds)),
  };
}
