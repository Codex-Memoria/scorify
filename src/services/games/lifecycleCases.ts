import { catalogGameOf, getCatalogGame } from '@/catalog/entries';
import { applicableRules } from '@/domain/game/applicableRules';
import type { GameId, TemplateId } from '@/domain/game/ids';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { asRunning, finishGame } from '@/domain/game/lifecycle';
import type { Game, GameTemplate } from '@/domain/game/types';
import type { Locale } from '@/lib/format';
import type { AppStore } from '@/store/store';
import type { NewGame, Rematch } from './createGamesService';
import type { GameContext } from './gameContext';

/** Starts a game over a copy of its rules, each seat given its id, with the catalogue entry of its template (GamesService.start). */
export function start(
  { putGame, newId, nowMs, store }: GameContext,
  { id, templateId, name, rules, participants }: Readonly<NewGame>
): Promise<Game> {
  const seats = participants.map((p) => ({ ...p, id: toParticipantId(newId()) }));
  // The plain start, the catalogue's and the rematch all end here, so they write the same entry (decision 0032).
  const template = savedTemplate(store, templateId);
  const catalogId = template && catalogGameOf(template)?.id;
  return putGame({
    id: id ?? toGameId(newId()),
    templateId,
    ...(catalogId === undefined ? {} : { catalogId }),
    name,
    rulesSnapshot: applicableRules(rules),
    participants: seats,
    rounds: [],
    status: 'running',
    startedAt: nowMs(),
    ...(rules.rotatingDealer && seats[0] ? { firstDealerId: seats[0].id } : {}),
  });
}

/** Starts the game `gameId` is played again as, on the table and rules given (GamesService.rematch). */
export async function rematch(context: GameContext, gameId: GameId, { locale, rules, participants }: Readonly<Rematch>): Promise<Game> {
  const game = context.requireGame(gameId);
  const templateId = await rematchTemplateId(context, game, locale);

  return start(context, { templateId, name: game.name, rules, participants });
}

/**
 * The template a rematch plays under: the game's own or, once it was removed, the one its catalogue
 * entry gets back (decision 0032). A game without an entry keeps its template id, which no template holds.
 */
async function rematchTemplateId({ store, templates }: GameContext, game: Game, locale: Locale): Promise<TemplateId | null> {
  if (!game.templateId || savedTemplate(store, game.templateId)) return game.templateId;
  const catalogGame = getCatalogGame(game.catalogId);
  if (!catalogGame) return game.templateId;
  return (await templates.ensureCatalogGame(catalogGame, locale)).id;
}

/** The template `templateId` names, while the user still has it. */
function savedTemplate(store: AppStore, templateId: TemplateId | null): GameTemplate | undefined {
  return templateId === null ? undefined : store.getState().templates.find((t) => t.id === templateId);
}

/** Ends the game now, by hand unless its rules had already ended it (GamesService.finish). */
export async function finish({ requireGame, putGame, nowMs }: GameContext, gameId: GameId): Promise<void> {
  const game = requireGame(gameId);
  await putGame(finishGame(game, game.status === 'finished' ? game.endReason : 'manual', nowMs()));
}

/** Plays on a game ended by hand, its titles dropped until it ends again (GamesService.resume). */
export async function resume({ requireGame, putGame }: GameContext, gameId: GameId): Promise<void> {
  const game = requireGame(gameId);
  // Screens offer it only for a game ended by hand: one its rules ended reopens by correcting its rounds.
  if (game.status !== 'finished' || game.endReason !== 'manual') throw new Error(`Game ${gameId} was not ended by hand`);
  await putGame(asRunning(game));
}

/** Deletes a game from the database and the store, then its drafts (GamesService.delete). */
export async function deleteGame({ db, drafts, store, usage }: GameContext, gameId: GameId): Promise<void> {
  const game = store.getState().games.find((g) => g.id === gameId);
  await db.deleteGame(gameId);
  store.getState().removeGame(gameId);
  if (game) usage.reportDeletion(game);
  // Last: a draft that fails to clear must not leave the store showing a game the database no longer holds.
  drafts.clear(gameId);
}

/** Deletes each game as `deleteGame` does, in order; one that fails does not stop the others (GamesService.deleteMany). */
export async function deleteGames(context: GameContext, gameIds: readonly GameId[]): Promise<void> {
  const failures: Error[] = [];
  for (const gameId of gameIds) {
    try {
      await deleteGame(context, gameId);
    } catch (e) {
      failures.push(new Error(`Game ${gameId} not deleted`, { cause: e }));
    }
  }
  if (failures.length > 0) throw new Error(`${failures.length} of ${gameIds.length} games not deleted`, { cause: failures });
}
