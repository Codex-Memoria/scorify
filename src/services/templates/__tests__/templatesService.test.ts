import { beforeEach, describe, expect, it } from '@jest/globals';
import { catalogDraft } from '@/catalog/entries';
import { CATALOG } from '@/catalog/list';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';
import { toTemplateId } from '@/domain/game/ids';

let app: TestApp;

beforeEach(async () => {
  app = createTestApp({ nowMs: 1_000 });
  await app.services.app.start();
});

const skyjo = CATALOG.find((g) => g.id === 'skyjo');

describe('saved games', () => {
  it('saves a game under its trimmed name', async () => {
    await app.services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: '  Skyjo ' });

    expect(app.store.getState().templates.map((t) => t.name)).toEqual(['Skyjo']);
    expect(app.db.stored('templates', 't1')).toMatchObject({ name: 'Skyjo' });
  });

  it('keeps out of a saved game the rules its calculator never reads', async () => {
    const draft = {
      ...QUICK_RULES,
      name: 'Skyjo',
      calculator: 'skyjo' as const,
      targetScore: 100,
      onTarget: 'immediate' as const,
      floorAtZero: true,
    };

    const saved = await app.services.templates.save(draft);

    expect(saved).toMatchObject({ calculator: 'skyjo', targetScore: 100 });
    expect(saved).not.toHaveProperty('onTarget');
    expect(saved).not.toHaveProperty('floorAtZero');
    expect(app.db.stored('templates', saved.id)).toEqual(saved);
  });

  it('gives a new game an id and the day it was made, and keeps them when it is saved again', async () => {
    const made = await app.services.templates.save({ ...QUICK_RULES, name: 'Skyjo' });
    app.clock.nowMs = 2_000;

    const renamed = await app.services.templates.save({ ...made, name: 'Skyjo du dimanche' });

    expect(made).toMatchObject({ id: expect.any(String), createdAt: 1_000 });
    expect(renamed).toMatchObject({ id: made.id, createdAt: 1_000, name: 'Skyjo du dimanche' });
    expect(app.store.getState().templates).toEqual([renamed]);
  });

  it('refuses a game without a name', async () => {
    await expect(app.services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: '  ' })).rejects.toMatchObject({
      key: 'gameNameRequired',
    });

    expect(app.db.tables.templates.size).toBe(0);
  });

  it('refuses a game no table could play, fewer seats at most than at least', async () => {
    const template = { ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo', minPlayers: 5, maxPlayers: 4 };

    await expect(app.services.templates.save(template)).rejects.toThrow('Template t1 seats 5 to 4 players');
    expect(app.db.tables.templates.size).toBe(0);
  });

  it('deletes a game', async () => {
    await app.services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo' });

    await app.services.templates.delete(toTemplateId('t1'));

    expect(app.store.getState().templates).toEqual([]);
    expect(app.db.tables.templates.size).toBe(0);
  });
});

describe('catalogue', () => {
  it('creates a catalogue game’s template once, even when asked twice at the same time', async () => {
    if (!skyjo) throw new Error('Skyjo left the catalogue');

    const [first, second] = await Promise.all([
      app.services.templates.ensureCatalogGame(skyjo, 'fr'),
      app.services.templates.ensureCatalogGame(skyjo, 'fr'),
    ]);

    expect(first.id).toBe(second.id);
    expect(app.store.getState().templates).toHaveLength(1);
    expect(await app.services.templates.ensureCatalogGame(skyjo, 'fr')).toEqual(first);
  });

  it('keeps out of a catalogue game’s template the rules its calculator never reads', async () => {
    if (!skyjo) throw new Error('Skyjo left the catalogue');
    const strayed = { ...skyjo, rules: { ...skyjo.rules, onTarget: 'immediate' as const, floorAtZero: true } };

    const created = await app.services.templates.ensureCatalogGame(strayed, 'fr');

    expect(created).not.toHaveProperty('onTarget');
    expect(created).not.toHaveProperty('floorAtZero');
    expect(app.db.stored('templates', created.id)).toEqual(created);
  });

  it('creates it again once the first attempt failed', async () => {
    if (!skyjo) throw new Error('Skyjo left the catalogue');
    const saveTemplate = app.db.saveTemplate;
    app.db.saveTemplate = () => Promise.reject(new Error('disk full'));
    await expect(app.services.templates.ensureCatalogGame(skyjo, 'fr')).rejects.toThrow('disk full');
    app.db.saveTemplate = saveTemplate;

    const created = await app.services.templates.ensureCatalogGame(skyjo, 'fr');

    expect(created).toMatchObject({ catalogId: 'skyjo', createdAt: 1_000 });
  });

  it('saves the adapted rules of a catalogue game that has no template yet as its template', async () => {
    if (!skyjo) throw new Error('Skyjo left the catalogue');

    const saved = await app.services.templates.save({ ...catalogDraft(skyjo, 'fr'), targetScore: 50 });

    expect(saved).toMatchObject({ name: 'Skyjo', catalogId: 'skyjo', targetScore: 50 });
    expect(app.store.getState().templates).toEqual([saved]);
  });

  it('saves a second draft of the same catalogue game into its template, never beside it', async () => {
    if (!skyjo) throw new Error('Skyjo left the catalogue');
    const first = await app.services.templates.save(catalogDraft(skyjo, 'fr'));
    app.clock.nowMs = 2_000;

    const second = await app.services.templates.save({ ...catalogDraft(skyjo, 'fr'), targetScore: 50 });

    expect(second).toMatchObject({ id: first.id, createdAt: 1_000, targetScore: 50 });
    expect(app.store.getState().templates).toEqual([second]);
  });
});
