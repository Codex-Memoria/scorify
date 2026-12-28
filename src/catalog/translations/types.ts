import type { CatalogId } from '@/catalog/list';

/** A game's guide in one language. `variants` is present exactly when the game has variants. */
export interface GameText {
  readonly name: string;
  readonly summary: string;
  readonly scoringHelp: string;
  readonly variants?: string;
}

/** Every catalogue game's guide in one language, by game id. */
export type GuideTranslations = Readonly<Record<CatalogId, GameText>>;
