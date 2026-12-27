/**
 * Ids typed per entity, so a game id never passes for a player id (decision 0008). They are made
 * only where an id enters the app: the decoders, the id generator's callers and the route params.
 */

declare const entity: unique symbol;

/** A string id that stands for one kind of entity only. */
type EntityId<Entity extends string> = string & { readonly [entity]: Entity };

/** Identifies a registered player; the brand keeps it from passing for another id. */
export type PlayerId = EntityId<'player'>;
/** Identifies a saved game; the brand keeps it from passing for another id. */
export type TemplateId = EntityId<'template'>;
/** Identifies a game; the brand keeps it from passing for another id. */
export type GameId = EntityId<'game'>;
/** A seat of a game: a player, a guest or a team. */
export type ParticipantId = EntityId<'participant'>;

/** Types a string read or generated as a player's id. */
export function toPlayerId(raw: string): PlayerId {
  // The brand exists only for the compiler: at run time the id is the same string.
  return raw as PlayerId;
}

/** Types a string read or generated as a saved game's id. */
export function toTemplateId(raw: string): TemplateId {
  // The brand exists only for the compiler: at run time the id is the same string.
  return raw as TemplateId;
}

/** Types a string read or generated as a game's id. */
export function toGameId(raw: string): GameId {
  // The brand exists only for the compiler: at run time the id is the same string.
  return raw as GameId;
}

/** Types a string read or generated as a seat's id. */
export function toParticipantId(raw: string): ParticipantId {
  // The brand exists only for the compiler: at run time the id is the same string.
  return raw as ParticipantId;
}
