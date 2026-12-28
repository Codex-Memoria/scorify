import type { Game, GameTemplate, Player } from './types';

/** The orders the app lists its data in; the store keeps each list sorted by one of them. */

/** Players by name, in the user's alphabet: « Émile » comes before « Zoé ». */
export function comparePlayerNames(a: Readonly<Player>, b: Readonly<Player>): number {
  return a.name.localeCompare(b.name);
}

/** Saved games in the order they were added; an edited one keeps its place. */
export function compareTemplateAdds(a: Readonly<GameTemplate>, b: Readonly<GameTemplate>): number {
  return a.createdAt - b.createdAt;
}

/** A saved game with how many times it was played. */
export interface TemplatePlays {
  readonly template: GameTemplate;
  readonly plays: number;
}

/** Saved games by how often they were played, the most played first, then by name. */
export function compareTemplatePlays(a: Readonly<TemplatePlays>, b: Readonly<TemplatePlays>): number {
  return b.plays - a.plays || a.template.name.localeCompare(b.template.name);
}

/** Games by start, the latest first. */
export function compareGameStarts(a: Readonly<Game>, b: Readonly<Game>): number {
  return b.startedAt - a.startedAt;
}
