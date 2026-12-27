import { findAdded, templateFromCatalog } from '@/catalog/entries';
import type { CatalogGame } from '@/catalog/types';
import { DomainError } from '@/domain/errors';
import { applicableRules } from '@/domain/game/applicableRules';
import { namedLines } from '@/domain/game/sheetComposition';
import type { TemplateId } from '@/domain/game/ids';
import { toTemplateId } from '@/domain/game/ids';
import { isPlayableRange } from '@/domain/game/playerRange';
import type { GameTemplate, TemplateDraft } from '@/domain/game/types';
import type { Locale } from '@/lib/format';
import type { AppDatabase } from '@/services/ports';
import type { AppStore } from '@/store/store';

/** The games that are the user's own: played, adapted or made by hand. */
export interface TemplatesService {
  /**
   * Saves a game under its trimmed name: a new one takes an id and today's date, a saved one keeps its own.
   * A draft of a catalogue game that already has a template saves into it, never beside it.
   * A range that is not playable (`isPlayableRange`) is a bug: it throws.
   * @throws DomainError `gameNameRequired` for a blank name.
   */
  save(draft: Readonly<TemplateDraft>): Promise<GameTemplate>;
  /** The user's template for a catalogue game, created (named in `locale`) if they have none yet. */
  ensureCatalogGame(entry: CatalogGame, locale: Locale): Promise<GameTemplate>;
  /** Deletes a saved game; the games played with it keep the rules they copied. */
  delete(id: TemplateId): Promise<void>;
}

/** What the templates service is built from. */
export interface TemplatesServiceDeps {
  readonly db: Pick<AppDatabase, 'saveTemplate' | 'deleteTemplate'>;
  readonly store: AppStore;
  readonly nowMs: () => number;
  readonly newId: () => string;
}

/** Builds the templates service; each change is saved before the store shows it. */
export function createTemplatesService({ db, store, nowMs, newId }: TemplatesServiceDeps): TemplatesService {
  const newTemplateId = (): TemplateId => toTemplateId(newId());
  /** Catalogue games being saved, so two quick taps share one template. */
  const pendingCatalogGames = new Map<string, Promise<GameTemplate>>();

  const write = async (template: Readonly<GameTemplate>): Promise<GameTemplate> => {
    if (!template.name.trim()) throw new DomainError('gameNameRequired');
    // The editor's steppers keep the range playable: another one is a bug, and no game could start from it.
    if (!isPlayableRange(template)) throw new Error(`Template ${template.id} seats ${template.minPlayers} to ${template.maxPlayers} players`);
    const { sheetLines, ...rules } = applicableRules(template);
    const trimmed = { ...rules, ...(sheetLines && { sheetLines: namedLines(sheetLines) }), name: template.name.trim() };
    await db.saveTemplate(trimmed);
    store.getState().putTemplate(trimmed);
    return trimmed;
  };

  /** The saved game a draft stands for: the one it names, or the catalogue game's own. */
  const savedFor = (id: TemplateId | undefined, catalogId: string | undefined): GameTemplate | undefined => {
    const { templates } = store.getState();
    return id ? templates.find((t) => t.id === id) : templates.find((t) => catalogId !== undefined && t.catalogId === catalogId);
  };

  const save = ({ id, name, catalogId, ...rules }: Readonly<TemplateDraft>): Promise<GameTemplate> => {
    const existing = savedFor(id, catalogId);
    return write({
      ...rules,
      name,
      ...(catalogId === undefined ? {} : { catalogId }),
      id: existing?.id ?? id ?? newTemplateId(),
      createdAt: existing?.createdAt ?? nowMs(),
    });
  };

  const createCatalogGame = (entry: CatalogGame, locale: Locale): Promise<GameTemplate> => {
    const template = templateFromCatalog({ entry, id: newTemplateId(), locale, createdAtMs: nowMs() });
    const pending = write(template).finally(() => pendingCatalogGames.delete(entry.id));
    pendingCatalogGames.set(entry.id, pending);
    return pending;
  };

  return {
    save,
    // Idempotent: a game that has a template, or is getting one right now, returns that template.
    ensureCatalogGame: (entry, locale) => {
      const existing = findAdded(entry, store.getState().templates);
      if (existing) return Promise.resolve(existing);
      return pendingCatalogGames.get(entry.id) ?? createCatalogGame(entry, locale);
    },
    delete: async (id) => {
      await db.deleteTemplate(id);
      store.getState().removeTemplate(id);
    },
  };
}
