import type { EpochMs } from '@/lib/epoch';
import type { Locale } from '@/lib/format';
import type { TemplateId } from '@/domain/game/ids';
import { MAX_SHEET_BOXES, sheetBoxes } from '@/domain/game/sheetLines';
import type { GameTemplate, Rules, SheetLine, TemplateDraft } from '@/domain/game/types';
import { guideText } from './guides';
import { CATALOG } from './list';
import { fold } from '@/lib/text';
import type { CatalogGame } from './types';

const byCatalogId: ReadonlyMap<string, CatalogGame> = new Map(CATALOG.map((g) => [g.id, g]));

/** Catalogue games by folded French and English name, to recognise a template the user named like one. */
const byFoldedName: ReadonlyMap<string, CatalogGame> = new Map(
  CATALOG.flatMap((g) => [fold(g.name.fr), fold(g.name.en)].map((name) => [name, g] as const))
);

/** The catalogue game with this id, if it exists. */
export function getCatalogGame(id: string | undefined): CatalogGame | undefined {
  return id ? byCatalogId.get(id) : undefined;
}

/** What the editor starts from to adapt a catalogue game: its rules and its name in the language, before any template exists. */
export function catalogDraft(entry: CatalogGame, locale: Locale): TemplateDraft {
  return { ...entry.rules, name: guideText(entry, locale).name, catalogId: entry.id };
}

/** A new game template from a catalogue entry, named in the current language. */
export function templateFromCatalog({
  entry,
  id,
  locale,
  createdAtMs,
}: {
  readonly entry: CatalogGame;
  readonly id: TemplateId;
  readonly locale: Locale;
  readonly createdAtMs: EpochMs;
}): GameTemplate {
  return { ...catalogDraft(entry, locale), id, createdAt: createdAtMs };
}

/**
 * The catalogue game a template comes from: its catalogId, or, for a game created by hand, the game of
 * the same name in French or English.
 */
export function catalogGameOf(template: GameTemplate): CatalogGame | undefined {
  return template.catalogId ? byCatalogId.get(template.catalogId) : catalogGameNamed(template.name);
}

/**
 * `rules` with the catalogue game's sheet lines where they say nothing about lines; an empty list is the user's
 * choice and stays. Lines they do have take the boxes the catalogue gives them: a saved game follows a sheet that
 * a later version of the catalogue completes (decision 0042).
 */
export function withCatalogSheet<T extends Rules>(rules: T, entry: CatalogGame | undefined): T {
  const sheetLines = entry?.rules.sheetLines;
  if (!rules.finalScoring || !sheetLines) return rules;

  return { ...rules, sheetLines: rules.sheetLines ? withCatalogBoxes(rules.sheetLines, sheetLines) : sheetLines };
}

/** `lines` with as many boxes as the same lines of `catalogLines`, unchanged when the sheet would hold too many. */
function withCatalogBoxes(lines: readonly SheetLine[], catalogLines: readonly SheetLine[]): readonly SheetLine[] {
  const boxesById = new Map(catalogLines.map(({ id, boxes }) => [id, boxes]));
  const boxed = lines.map((line) => {
    const boxes = boxesById.get(line.id);

    return boxes === undefined ? line : { ...line, boxes };
  });

  return sheetBoxes(boxed).length > MAX_SHEET_BOXES ? lines : boxed;
}

/** The catalogue game with this name in either language, ignoring case, accents and punctuation. */
function catalogGameNamed(name: string): CatalogGame | undefined {
  return byFoldedName.get(fold(name));
}

/** The user's template for this catalogue game, if they already have one. */
export function findAdded(entry: CatalogGame, templates: readonly GameTemplate[]): GameTemplate | undefined {
  return templates.find((t) => catalogGameOf(t)?.id === entry.id);
}
