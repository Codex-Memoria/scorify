import { isPlayedWith, withExpansion, withoutExpansion } from '@/catalog/expansions';
import type { CatalogExpansion, Localized } from '@/catalog/types';
import { MAX_SHEET_BOXES, sheetBoxes } from '@/domain/game/sheetLines';
import type { Rules } from '@/domain/game/types';
import type { ApplyRulesChange } from '@/utils/rulesEdit';

/** An expansion the rules card offers, whether this game is played with it, and choosing so. */
export interface ExpansionEdit {
  readonly name: Localized;
  readonly isPlayed: boolean;
  readonly choose: (isPlayed: boolean) => void;
}

/** Whether the rules card offers `expansion`: not to a game that enters one total, nor when the sheet has no room for its lines. */
export function isOffered({ sheetLines = [] }: Pick<Rules, 'sheetLines'>, expansion: CatalogExpansion): boolean {
  return sheetLines.length > 0 && sheetBoxes(withExpansion(sheetLines, expansion)).length <= MAX_SHEET_BOXES;
}

/** What the rules card offers of `expansions`; each choice goes to `apply`. */
export function expansionEditsOf(rules: Readonly<Rules>, expansions: readonly CatalogExpansion[], apply: ApplyRulesChange): ExpansionEdit[] {
  const { sheetLines = [] } = rules;

  return expansions
    .filter((expansion) => isOffered(rules, expansion))
    .map((expansion) => ({
      name: expansion.name,
      isPlayed: isPlayedWith(sheetLines, expansion),
      choose: (isPlayed: boolean) =>
        apply((latest) => ({ ...latest, sheetLines: (isPlayed ? withExpansion : withoutExpansion)(latest.sheetLines ?? [], expansion) })),
    }));
}
