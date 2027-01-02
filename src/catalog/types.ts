import { DEFAULT_RULES } from '@/domain/game/scoring';
import type { Rules, SheetLine } from '@/domain/game/types';
import type { CatalogId } from './list';
import type { ReminderEntry } from './scoring/types';

/** A text in French and English; the guides in the other languages live in translations/. */
export interface Localized {
  readonly fr: string;
  readonly en: string;
}

/** The catalogue's categories, in the order of its filter chips. */
export const CATALOG_CATEGORIES = ['cards', 'dice', 'board', 'party', 'outdoor'] as const;
/** A catalogue category, one filter chip. */
export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number];

/** What a game's box says about it, each fact only when checked against a source. */
export interface BoxFacts {
  readonly publisher?: string;
  readonly designers?: readonly string[];
  readonly year?: number;
  /** The playing time printed on the box, in minutes; one figure when both ends are the same. */
  readonly playMinutes?: { readonly min: number; readonly max: number };
  readonly minAge?: number;
  /** A public-domain game (Belote, Tarot, Pétanque, Yams…), shown as « Jeu traditionnel ». */
  readonly traditional?: true;
}

/** An expansion played or not, chosen at launch, with the lines it adds to the end-of-game sheet (decision 0042). */
export interface CatalogExpansion {
  /** Its name on the box, the English one outside French (boxName). */
  readonly name: Localized;
  readonly lines: readonly SheetLine[];
  /** The game's own lines it leaves out, whose place its lines take. */
  readonly replaces?: readonly SheetLine[];
  /** What it adds to the game's scoring reminder; an entry on a line of the game stands for the game's own. */
  readonly scoringReminder?: readonly ReminderEntry[];
}

/** A catalogue game. `Id` is a single literal while a game file declares it, any catalogue id after. */
export interface CatalogGame<Id extends string = CatalogId> {
  /** Stable id, kept on templates added from the catalogue. Also the file name. */
  readonly id: Id;
  readonly name: Localized;
  /** Other names and spellings players type for it, in any language: searched, never shown. */
  readonly aliases?: readonly string[];
  readonly category: CatalogCategory;
  /** Scorify rules applied when the game is added; the user can change them afterwards. */
  readonly rules: Readonly<Rules>;
  /** Its expansions, each played or not, whatever the others. */
  readonly expansions?: readonly CatalogExpansion[];
  /** What the game is and how it ends, in our own words (never copied from the rulebook). */
  readonly summary: Localized;
  /** How to count the points, in our own words. */
  readonly scoringHelp: Localized;
  /** The points of each line of the sheet, shown in place of `scoringHelp` while counting. */
  readonly scoringReminder?: readonly ReminderEntry[];
  /** Who wins when the first place is shared, as the official rules settle it; none while it is not checked. */
  readonly tieBreak?: Localized;
  /** Common house rules worth knowing, such as Belote played to 501. */
  readonly variants?: Localized;
  /** Link to the publisher's official rules, only when checked. */
  readonly officialRules?: string;
  /** Not confirmed at a table yet: shown « Nouveau », with a way to send feedback from its guide (decision 0043). */
  readonly unconfirmed?: boolean;
  /** The scoring is not known yet: generic rules and help, flagged « à compléter » in the app. */
  readonly incomplete?: boolean;
  /** Publisher, designers, year, playing time and age from the box; none for a game not yet checked. */
  readonly box?: BoxFacts;
}

/** Declares a catalogue game; rules not given take the usual defaults. The id keeps its literal type. */
export function defineGame<const Id extends string>(
  game: Omit<CatalogGame<string>, 'id' | 'rules'> & { id: Id; rules: Partial<Rules> }
): CatalogGame<Id> {
  return { ...game, rules: { ...DEFAULT_RULES, ...game.rules } };
}
