import { describe, expect, it } from '@jest/globals';
import { toTemplateId } from '@/domain/game/ids';
import type { TemplatePlays } from '@/domain/game/order';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameEntry } from '@/utils/gameSections';
import { gameSections } from '@/utils/gameSections';

/** A game of the user's own, played `plays` times. */
function mine(name: string, plays: number, catalogId?: string): TemplatePlays {
  return { template: { ...QUICK_RULES, id: toTemplateId(`t-${name}`), name, createdAt: 0, ...(catalogId ? { catalogId } : {}) }, plays };
}

const sections = (templates: readonly TemplatePlays[], query = '', filters = {}, locale: 'fr' | 'en' = 'fr') =>
  gameSections({ templates, query, filters, locale });

const names = (entries: readonly GameEntry[]): string[] => entries.map((entry) => (entry.kind === 'mine' ? entry.template.name : entry.name));

const sectionOf = (all: ReturnType<typeof sections>, key: 'mine' | 'all'): readonly GameEntry[] => all.find((s) => s.key === key)?.data ?? [];

describe('gameSections', () => {
  it('applies the filters to both sections, a game whose facts are unknown not passing one', () => {
    const result = sections([mine('Yams', 2, 'yams'), mine('Skyjo', 1, 'skyjo'), mine('Mon jeu', 0)], '', { category: 'dice' });

    expect(names(sectionOf(result, 'mine'))).toEqual(['Yams']);
    expect(sectionOf(result, 'all').every((entry) => entry.kind === 'catalogue' && entry.game.category === 'dice')).toBe(true);
  });
});
