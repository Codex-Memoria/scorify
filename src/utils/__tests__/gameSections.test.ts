import { describe, expect, it } from '@jest/globals';
import { getCatalogGame } from '@/catalog/entries';
import { CATALOG, DISABLED_GAMES } from '@/catalog/list';
import { toTemplateId } from '@/domain/game/ids';
import type { TemplatePlays } from '@/domain/game/order';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameEntry } from '@/utils/gameSections';
import { gameEntryKey, gameSections } from '@/utils/gameSections';
import { required } from '@/test/required';

/** A game of the user's own, played `plays` times. */
function mine(name: string, plays: number, catalogId?: string): TemplatePlays {
  return { template: { ...QUICK_RULES, id: toTemplateId(`t-${name}`), name, createdAt: 0, ...(catalogId ? { catalogId } : {}) }, plays };
}

const sections = (templates: readonly TemplatePlays[], query = '', filters = {}, locale: 'fr' | 'en' = 'fr') =>
  gameSections({ templates, query, filters, locale });

const names = (entries: readonly GameEntry[]): string[] => entries.map((entry) => (entry.kind === 'mine' ? entry.template.name : entry.name));

const sectionOf = (all: ReturnType<typeof sections>, key: 'mine' | 'all'): readonly GameEntry[] => all.find((s) => s.key === key)?.data ?? [];

describe('gameSections', () => {
  it('lists the whole catalogue under « Tous les jeux » while no game is the user’s own', () => {
    const result = sections([]);

    expect(result.map((s) => s.key)).toEqual(['all']);
    expect(sectionOf(result, 'all')).toHaveLength(CATALOG.length - DISABLED_GAMES.size);
  });

  it('puts the user’s games first, in the order given, then the rest of the catalogue', () => {
    const result = sections([mine('Belote', 5, 'belote'), mine('Skyjo', 1, 'skyjo')]);

    expect(result.map((s) => s.key)).toEqual(['mine', 'all']);
    expect(names(sectionOf(result, 'mine'))).toEqual(['Belote', 'Skyjo']);
  });

  it('leaves a game of the user’s own out of the rest of the catalogue, once it has a template', () => {
    const all = sectionOf(sections([mine('Notre Skyjo', 1, 'skyjo')]), 'all');

    expect(all.some((entry) => entry.kind === 'catalogue' && entry.game.id === 'skyjo')).toBe(false);
    expect(all.some((entry) => entry.kind === 'catalogue' && entry.game.id === 'belote')).toBe(true);
  });

  it('counts a game made by hand under a catalogue name as that game', () => {
    const all = sectionOf(sections([mine('Skyjo', 0)]), 'all');

    expect(all.some((entry) => entry.kind === 'catalogue' && entry.game.id === 'skyjo')).toBe(false);
  });

  it('links a game of the user’s own to the catalogue game it comes from', () => {
    const [entry] = sectionOf(sections([mine('Notre Skyjo', 1, 'skyjo'), mine('Mon jeu', 0)]), 'mine');

    expect(entry).toMatchObject({ kind: 'mine', catalog: getCatalogGame('skyjo'), plays: 1 });
  });

  it('orders the rest of the catalogue by name, in the language', () => {
    const all = names(sectionOf(sections([], '', {}, 'en'), 'all'));

    expect(all).toEqual([...all].sort((a, b) => a.localeCompare(b)));
    expect(names(sectionOf(sections([], '6 qui prend', {}, 'fr'), 'all'))).toEqual(['6 qui prend !']);
    expect(names(sectionOf(sections([], '6 qui prend', {}, 'en'), 'all'))).toEqual(['Take 5']);
  });

  it('narrows both sections to the games whose name matches the search', () => {
    const result = sections([mine('Skyjo', 1, 'skyjo'), mine('Tarot', 1, 'tarot')], 'sky');

    expect(names(sectionOf(result, 'mine'))).toEqual(['Skyjo']);
    expect(names(sectionOf(result, 'all')).every((name) => /sky/i.test(name))).toBe(true);
  });

  it('keeps a game made by hand whose name matches the search', () => {
    const result = sections([mine('Mon jeu du dimanche', 0)], 'dimanche');

    expect(names(sectionOf(result, 'mine'))).toEqual(['Mon jeu du dimanche']);
    expect(sectionOf(result, 'all')).toEqual([]);
  });

  it('keeps a renamed game of the user’s own when the search names its catalogue game', () => {
    const result = sections([mine('Notre jeu de cartes', 1, 'skyjo')], 'skyjo');

    expect(names(sectionOf(result, 'mine'))).toEqual(['Notre jeu de cartes']);
  });

  it('applies the filters to both sections, a game whose facts are unknown not passing one', () => {
    const result = sections([mine('Yams', 2, 'yams'), mine('Skyjo', 1, 'skyjo'), mine('Mon jeu', 0)], '', { category: 'dice' });

    expect(names(sectionOf(result, 'mine'))).toEqual(['Yams']);
    expect(sectionOf(result, 'all').every((entry) => entry.kind === 'catalogue' && entry.game.category === 'dice')).toBe(true);
  });

  it('leaves out a section nothing is left in', () => {
    expect(sections([mine('Skyjo', 1, 'skyjo')], 'zzzz')).toEqual([]);
  });
});

describe('gameEntryKey', () => {
  it('keys a game of the user’s own by its template and a catalogue game by its id', () => {
    const [mineEntry] = sectionOf(sections([mine('Skyjo', 1, 'skyjo')]), 'mine');
    const catalogueEntry = sectionOf(sections([]), 'all').find((entry) => entry.kind === 'catalogue' && entry.game.id === 'skyjo');

    expect(gameEntryKey(required(mineEntry, 'a game of the user'))).toBe('t-Skyjo');
    expect(gameEntryKey(required(catalogueEntry, 'Skyjo in the catalogue'))).toBe('skyjo');
  });
});
